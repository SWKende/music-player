// ==================== GBAComponent ====================
const GBAComponent = {
  _container: null,
  _root: null,
  _apiBase: '',
  _audio: null,

  // ==================== STATE ====================
  _currentView: 'songs',
  _playQueue: [],
  _currentIndex: -1,
  _playMode: 'loop',
  _favoritesSet: new Set(),
  _currentPlaylistId: null,
  _allSongs: [],
  _searchTimeout: null,
  _searchController: null,
  _foldersController: null,
  _lastProgressUpdate: 0,
  _lastSeekUpdate: 0,
  _detailPanelExpanded: false,

  // ==================== SVG ICONS ====================
  _svgHeartFilled: '<svg width="14" height="14" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
  _svgHeartOutline: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',

  // ==================== MOUNT ====================
  mount(container, options = {}) {
    console.log('[GBAComponent] mount called, container:', container.id);
    this._container = container;
    this._apiBase = options.apiBase !== undefined ? options.apiBase : '';
    const title = options.title || '';

    // Inject stylesheet if not already injected
    if (!document.getElementById('gba-shell-css')) {
      const link = document.createElement('link');
      link.id = 'gba-shell-css';
      link.rel = 'stylesheet';
      link.href = '/renderer/components/gba-shell/gba-shell.css';
      document.head.appendChild(link);
    }

    // Fetch and clone template
    fetch('/renderer/components/gba-shell/gba-shell.html')
      .then(r => {
        console.log('[GBAComponent] fetch response status:', r.status, r.ok);
        if (!r.ok) throw new Error('Failed to load gba-shell.html: ' + r.status);
        return r.text();
      })
      .then(html => {
        console.log('[GBAComponent] html received, length:', html.length);
        this._root = document.createElement('div');
        this._root.innerHTML = html;
        const shell = this._root.querySelector('.gba-shell');
        console.log('[GBAComponent] shell element:', shell ? 'found' : 'NOT FOUND');
        container.appendChild(shell);
        console.log('[GBAComponent] shell appended to container');

        // Set initial title
        const statusEl = this._$('status-title');
        console.log('[GBAComponent] status-title element:', statusEl ? 'found' : 'NOT FOUND');
        if (statusEl) statusEl.textContent = title;

        // Bind all events
        try {
          this._bindEvents();
          console.log('[GBAComponent] _bindEvents completed');
        } catch(e) {
          console.error('[GBAComponent] _bindEvents error:', e);
          throw e;
        }

        // Auto-init after mount
        try {
          this.init();
          console.log('[GBAComponent] init completed');
        } catch(e) {
          console.error('[GBAComponent] init error:', e);
          throw e;
        }
      })
      .catch(err => {
        console.error('[GBAComponent] mount error:', err);
        document.body.insertAdjacentHTML('beforeend', '<div style="position:fixed;bottom:10px;left:10px;background:red;color:white;padding:10px;font-size:12px;z-index:9999">GBA Component Error: ' + err.message + '</div>');
      });
  },

  // ==================== INIT ====================
  init() {
    this._showView('songs');
    this._loadFavorites();
    this._loadSongs();
  },

  // ==================== DESTROY ====================
  destroy() {
    if (this._root) {
      const shell = this._root.querySelector('.gba-shell') || this._container.querySelector('.gba-shell');
      if (shell) shell.remove();
      this._root = null;
    }
    this._container = null;
    this._audio = null;
  },

  // ==================== PRIVATE HELPERS ====================
  _$(id) {
    // Look within the mounted shell, or fall back to global (for app-level elements)
    const root = this._container.querySelector('.gba-shell');
    return root ? root.querySelector('#' + id) : document.getElementById(id);
  },

  _api(path) {
    return this._apiBase + path;
  },

  _formatTime(sec) {
    if (!sec || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  },

  _getAudio() {
    if (!this._audio) {
      this._audio = document.getElementById('audio-player');
    }
    return this._audio;
  },

  // ==================== EVENT BINDING ====================
  _bindEvents() {
    const audio = this._getAudio();
    const $ = this._$.bind(this);

    // View switching - shoulder buttons
    $('btn-prev-view').addEventListener('click', () => {
      if (this._detailPanelExpanded) this._hideDetailPanel();
      const views = ['songs', 'artists', 'albums', 'playlists', 'history', 'folders'];
      const idx = views.indexOf(this._currentView);
      this._showView(views[(idx - 1 + views.length) % views.length]);
    });
    $('btn-next-view').addEventListener('click', () => {
      if (this._detailPanelExpanded) this._hideDetailPanel();
      const views = ['songs', 'artists', 'albums', 'playlists', 'history', 'folders'];
      const idx = views.indexOf(this._currentView);
      this._showView(views[(idx + 1) % views.length]);
    });

    // SELECT cycles views
    $('btn-select').addEventListener('click', () => {
      const views = ['songs', 'artists', 'albums', 'playlists', 'history', 'folders'];
      const idx = views.indexOf(this._currentView);
      this._showView(views[(idx + 1) % views.length]);
    });

    // Power off button
    $('power-btn').addEventListener('click', () => {
      if (window.gbaAPI && window.gbaAPI.closeApp) {
        window.gbaAPI.closeApp();
      }
    });

    // START toggles play/pause
    $('btn-start').addEventListener('click', () => this._togglePlayPause());

    // A button = play/pause
    $('btn-a').addEventListener('click', () => this._togglePlayPause());

    // B button = toggle favorite
    $('btn-b').addEventListener('click', () => {
      if (this._currentIndex >= 0 && this._playQueue[this._currentIndex]) {
        this._toggleFavorite(this._playQueue[this._currentIndex].id);
      }
    });

    // D-pad
    $('dpad-up').addEventListener('click', () => {
      if (this._playMode === 'single') { audio.currentTime = 0; audio.play(); return; }
      if (this._playMode === 'shuffle') { this._playSong(Math.floor(Math.random() * this._playQueue.length)); return; }
      this._playSong((this._currentIndex - 1 + this._playQueue.length) % this._playQueue.length);
    });
    $('dpad-down').addEventListener('click', () => {
      if (this._playMode === 'single') { audio.currentTime = 0; audio.play(); return; }
      if (this._playMode === 'shuffle') { this._playSong(Math.floor(Math.random() * this._playQueue.length)); return; }
      this._playSong((this._currentIndex + 1) % this._playQueue.length);
    });
    $('dpad-left').addEventListener('click', () => {
      if (audio.duration) audio.currentTime = Math.max(0, audio.currentTime - 10);
    });
    $('dpad-right').addEventListener('click', () => {
      if (audio.duration) audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
    });
    const dpadCenter = $('dpad-center');
    if (dpadCenter) {
      dpadCenter.addEventListener('click', () => {
        const modes = ['loop', 'single', 'shuffle'];
        const idx = (modes.indexOf(this._playMode) + 1) % modes.length;
        this._playMode = modes[idx];
        $('status-title').textContent = `模式: ${['列表循环', '单曲循环', '随机播放'][idx]}`;
        setTimeout(() => {
          if (this._currentIndex >= 0 && this._playQueue[this._currentIndex]) {
            $('status-title').textContent = `♪ ${this._playQueue[this._currentIndex].title}`;
          } else {
            $('status-title').textContent = 'GBA 音乐播放器';
          }
        }, 1500);
      });
    }

    // Audio events
    audio.addEventListener('ended', () => {
      if (this._playMode === 'single') { audio.currentTime = 0; audio.play(); return; }
      if (this._playMode === 'shuffle') { this._playSong(Math.floor(Math.random() * this._playQueue.length)); return; }
      this._playSong((this._currentIndex + 1) % this._playQueue.length);
    });
    audio.addEventListener('timeupdate', () => {
      if (audio.duration) {
        const now = Date.now();
        if (now - this._lastProgressUpdate < 250) return;
        this._lastProgressUpdate = now;
        const pct = (audio.currentTime / audio.duration) * 100;
        $('np-progress-fill').style.width = pct + '%';
        $('np-time').textContent = this._formatTime(audio.currentTime);
        // Update lyrics highlight
        this._updateLyricsHighlight(audio.currentTime);
      }
    });
    audio.addEventListener('loadedmetadata', () => {
      $('np-duration').textContent = this._formatTime(audio.duration);
    });

    // Progress bar click
    $('np-progress-fill').parentElement.addEventListener('click', (e) => {
      if (!audio.duration) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const pct = (e.clientX - rect.left) / rect.width;
      audio.currentTime = pct * audio.duration;
    });

    // Detail panel - click on mini player cover to expand
    $('np-cover').addEventListener('click', (e) => {
      e.stopPropagation();
      this._toggleDetailPanel();
    });

    // Search
    $('search-input').addEventListener('input', (e) => {
      clearTimeout(this._searchTimeout);
      this._searchTimeout = setTimeout(() => {
        this._loadSongs(e.target.value.trim());
      }, 300);
    });

    // Artists
    $('back-artists').addEventListener('click', () => {
      $('artist-list').classList.remove('hidden');
      $('artist-songs-view').classList.add('hidden');
    });

    // Albums
    $('back-albums').addEventListener('click', () => {
      $('album-list').classList.remove('hidden');
      $('album-songs-view').classList.add('hidden');
    });

    // Playlists
    $('fav-entry').addEventListener('click', () => this._loadPlaylistDetail('favorites'));
    $('create-playlist-btn').addEventListener('click', () => this._showCreatePlaylistModal());
    $('back-playlists').addEventListener('click', () => this._showView('playlists'));
    $('play-all-btn').addEventListener('click', () => this._playAllPlaylist());
    $('rename-pl-btn').addEventListener('click', () => this._showRenamePlaylistModal());
    $('delete-pl-btn').addEventListener('click', () => this._showDeletePlaylistModal());
    $('add-song-to-pl-btn').addEventListener('click', () => this._showAddSongModal());

    // History
    $('clear-history-btn').addEventListener('click', () => this._showClearHistoryModal());

    // Folders
    $('add-folder-btn').addEventListener('click', () => this._handleAddFolder());
    $('scan-btn').addEventListener('click', () => this._handleScan());
  },

  // ==================== VIEW SWITCHING ====================
  _showView(name) {
    this._currentView = name;
    const $ = this._$.bind(this);
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    const el = $(`view-${name}`);
    if (el) el.classList.remove('hidden');

    const titles = {
      songs: '全部歌曲', artists: '歌手', albums: '专辑',
      playlists: '我的歌单', history: '播放历史', folders: '文件夹管理'
    };
    $('status-title').textContent = titles[name] || '';
    $('status-title').classList.remove('playing');

    if (name === 'songs') this._loadSongs();
    if (name === 'artists') this._loadArtists();
    if (name === 'albums') this._loadAlbums();
    if (name === 'playlists') this._loadPlaylists();
    if (name === 'history') this._loadHistory();
    if (name === 'folders') this._loadFolders();
  },

  // ==================== PLAYBACK ====================
  _playSong(index) {
    if (index < 0 || index >= this._playQueue.length) return;
    this._currentIndex = index;
    const song = this._playQueue[index];
    const audio = this._getAudio();
    audio.src = this._api(`/api/songs/${song.id}/stream`);
    audio.play();
    this._updateNowPlaying(song);
    this._highlightSong(song.id);
    this._recordHistory(song.id);
  },

  _togglePlayPause() {
    const audio = this._getAudio();
    if (!audio.src) return;
    if (audio.paused) {
      audio.play();
    } else {
      audio.pause();
    }
  },

  _updateNowPlaying(song) {
    const $ = this._$.bind(this);
    $('np-title').textContent = song.title || '未知';
    $('np-artist').textContent = song.artist || '';
    $('np-cover-img').src = this._api(`/api/songs/${song.id}/cover?t=${Date.now()}`);
    $('status-title').innerHTML = `<span class="music-icon">♪</span> ${song.title}`;
    $('status-title').classList.add('playing');

    // Update detail panel if expanded
    if (this._detailPanelExpanded) {
      $('detail-title').textContent = song.title || '未知';
      $('detail-artist').textContent = song.artist || '';
      $('detail-cover-img').src = this._api(`/api/songs/${song.id}/cover?t=${Date.now()}`);
      this._loadLyrics(song.id);
    }
  },

  _highlightSong(songId) {
    const $ = this._$.bind(this);
    document.querySelectorAll('.song-item.active').forEach(el => el.classList.remove('active'));
    const activeView = document.querySelector('.view:not(.hidden)');
    if (activeView) {
      const target = activeView.querySelector(`.song-item[data-index="${this._currentIndex}"]`);
      if (target) target.classList.add('active');
    }
  },

  // ==================== DETAIL PANEL ====================
  _toggleDetailPanel() {
    if (this._detailPanelExpanded) {
      this._hideDetailPanel();
    } else {
      this._showDetailPanel();
    }
  },

  _showDetailPanel() {
    const $ = this._$.bind(this);
    if (this._currentIndex < 0) return;

    const panel = $('detail-panel');
    const screenInner = panel.parentElement;

    // Calculate height
    const statusBar = screenInner.querySelector('.status-bar');
    const nowPlayingBar = screenInner.querySelector('.now-playing-bar');
    const screenBrand = screenInner.querySelector('.screen-brand');
    const totalHeight = screenInner.clientHeight;
    const usedHeight = statusBar.offsetHeight + nowPlayingBar.offsetHeight + screenBrand.offsetHeight;
    const panelHeight = totalHeight - usedHeight;

    panel.style.height = panelHeight + 'px';
    panel.classList.add('expanded');
    this._detailPanelExpanded = true;

    // Load current song info and lyrics
    const song = this._playQueue[this._currentIndex];
    if (song) {
      $('detail-title').textContent = song.title || '未知';
      $('detail-artist').textContent = song.artist || '';
      $('detail-cover-img').src = this._api(`/api/songs/${song.id}/cover?t=${Date.now()}`);
      this._loadLyrics(song.id);
    }
  },

  _hideDetailPanel() {
    const $ = this._$.bind(this);
    const panel = $('detail-panel');
    panel.classList.remove('expanded');
    this._detailPanelExpanded = false;
  },

  async _loadLyrics(songId) {
    const $ = this._$.bind(this);
    const lyricsContent = $('lyrics-content');

    try {
      const res = await fetch(this._api(`/api/songs/${songId}/lyrics`));
      const data = await res.json();

      if (data.lyrics && data.lyrics.trim()) {
        // Parse lyrics into lines with timestamps
        this._parsedLyrics = this._parseLyrics(data.lyrics);
        this._currentLyricIndex = -1;

        if (this._parsedLyrics.length > 0) {
          // Render lyrics as HTML
          lyricsContent.innerHTML = this._parsedLyrics.map((line, i) =>
            `<div class="lyrics-line" data-index="${i}">${this._escapeHtml(line.text)}</div>`
          ).join('');
          lyricsContent.classList.remove('lyrics-placeholder');

          // Bind click events to seek to timestamp
          lyricsContent.querySelectorAll('.lyrics-line').forEach((el) => {
            el.addEventListener('click', () => {
              const idx = parseInt(el.dataset.index, 10);
              const timestamp = this._parsedLyrics[idx].timestamp;
              const audio = this._getAudio();
              if (audio) {
                audio.currentTime = timestamp;
                audio.play();
              }
            });
          });

          // Set all lines to inactive initially (no highlight until playback starts)
          lyricsContent.querySelectorAll('.lyrics-line').forEach((el) => {
            el.classList.add('inactive');
          });
        } else {
          // No timestamps, display as plain text
          lyricsContent.textContent = data.lyrics;
          lyricsContent.classList.remove('lyrics-placeholder');
        }
      } else {
        lyricsContent.textContent = '暂无歌词';
        lyricsContent.classList.add('lyrics-placeholder');
        this._parsedLyrics = [];
        this._currentLyricIndex = -1;
      }
    } catch (e) {
      console.error('Failed to load lyrics:', e);
      lyricsContent.textContent = '暂无歌词';
      lyricsContent.classList.add('lyrics-placeholder');
      this._parsedLyrics = [];
      this._currentLyricIndex = -1;
    }
  },

  _parseLyrics(lyricsText) {
    const lines = lyricsText.split('\n');
    const parsed = [];

    for (const line of lines) {
      // Match timestamp format [mm:ss.xx] or [mm:ss]
      const match = line.match(/^\[(\d{1,2}):(\d{2})(?:\.\d{2})?\](.*)$/);
      if (match) {
        const mins = parseInt(match[1], 10);
        const secs = parseInt(match[2], 10);
        const timestamp = mins * 60 + secs;
        const text = match[3].trim();
        // Skip empty lines and metadata lines (like [by:...])
        if (text && !text.startsWith('[by:')) {
          parsed.push({ timestamp, text });
        }
      }
    }

    // Sort by timestamp
    parsed.sort((a, b) => a.timestamp - b.timestamp);
    return parsed;
  },

  _updateLyricsHighlight(currentTime) {
    const $ = this._$.bind(this);
    if (!this._parsedLyrics || this._parsedLyrics.length === 0) return;
    if (!this._detailPanelExpanded) return;

    const lyricsContent = $('lyrics-content');
    const lines = lyricsContent.querySelectorAll('.lyrics-line');

    // Find the current lyric index
    let newIndex = -1;
    for (let i = this._parsedLyrics.length - 1; i >= 0; i--) {
      if (currentTime >= this._parsedLyrics[i].timestamp) {
        newIndex = i;
        break;
      }
    }

    // Only update if index changed
    if (newIndex !== this._currentLyricIndex) {
      this._currentLyricIndex = newIndex;

      lines.forEach((line, i) => {
        if (i === newIndex) {
          line.classList.add('active');
          line.classList.remove('inactive');
        } else {
          line.classList.remove('active');
          line.classList.add('inactive');
        }
      });

      // Scroll to current lyric
      if (newIndex >= 0 && lines[newIndex]) {
        lines[newIndex].scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  },

  _escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  // ==================== FAVORITES ====================
  async _loadFavorites() {
    const $ = this._$.bind(this);
    try {
      const res = await fetch(this._api('/api/favorites'));
      const songs = await res.json();
      this._favoritesSet = new Set(songs.map(s => s.id));
      $('fav-count').textContent = songs.length;
    } catch (e) { console.error(e); }
  },

  async _toggleFavorite(songId) {
    try {
      const res = await fetch(this._api(`/api/favorites/${songId}`), { method: 'POST' });
      const data = await res.json();
      if (data.favorited) this._favoritesSet.add(songId);
      else this._favoritesSet.delete(songId);
      document.querySelectorAll(`.song-fav[data-song-id="${songId}"]`).forEach(el => {
        el.classList.toggle('faved', data.favorited);
        el.innerHTML = data.favorited ? this._svgHeartFilled : this._svgHeartOutline;
      });
      this._loadFavorites();
    } catch (e) { console.error(e); }
  },

  // ==================== HISTORY ====================
  async _recordHistory(songId) {
    try {
      await fetch(this._api('/api/history'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ song_id: songId }),
      });
    } catch (e) { console.error(e); }
  },

  // ==================== SONGS VIEW ====================
  async _loadSongs(search) {
    const $ = this._$.bind(this);
    // Cancel previous search request if still pending
    if (this._searchController) {
      this._searchController.abort();
    }
    this._searchController = new AbortController();

    try {
      let url = this._api('/api/songs');
      if (search) url += `?search=${encodeURIComponent(search)}`;
      const res = await fetch(url, { signal: this._searchController.signal });
      this._allSongs = await res.json();
      this._renderSongList($('song-list'), this._allSongs);
      $('songs-title').textContent = search ? `搜索: ${search}` : '全部歌曲';
    } catch (e) {
      // Ignore AbortError - it's expected when canceling requests
      if (e.name !== 'AbortError') {
        console.error(e);
      }
    }
  },

  _renderSongList(container, songs, showRemove, playlistId) {
    const $ = this._$.bind(this);
    if (!songs.length) {
      container.innerHTML = '<div class="empty-state">没有歌曲</div>';
      return;
    }

    // Use DocumentFragment to reduce reflow
    const fragment = document.createDocumentFragment();
    songs.forEach((song, i) => {
      const faved = this._favoritesSet.has(song.id);
      const div = document.createElement('div');
      div.className = 'song-item';
      div.dataset.songId = song.id;
      div.dataset.index = i;
      div.innerHTML = `
          <span class="song-num">${i + 1}</span>
          <div class="song-info">
              <span class="song-name">${song.title}</span>
              <span class="song-sub">${song.artist || song.album || ''}</span>
          </div>
          <span class="song-dur">${this._formatTime(song.duration)}</span>
          ${showRemove
              ? `<span class="song-remove" data-song-id="${song.id}">✕</span>`
              : `<span class="song-fav ${faved ? 'faved' : ''}" data-song-id="${song.id}">${faved ? this._svgHeartFilled : this._svgHeartOutline}`
          }
      `;
      fragment.appendChild(div);
    });

    // Clear and append in one operation
    container.innerHTML = '';
    container.appendChild(fragment);

    // Use event delegation instead of individual listeners
    container.onclick = (e) => {
      const row = e.target.closest('.song-item');
      if (!row) return;

      if (e.target.closest('.song-fav')) {
        e.stopPropagation();
        this._toggleFavorite(parseInt(e.target.closest('.song-fav').dataset.songId));
        return;
      }
      if (e.target.closest('.song-remove')) {
        e.stopPropagation();
        const songId = parseInt(e.target.closest('.song-remove').dataset.songId);
        fetch(this._api(`/api/playlists/${playlistId}/songs/${songId}`), { method: 'DELETE' })
          .then(() => this._loadPlaylistDetail(playlistId));
        return;
      }

      const idx = parseInt(row.dataset.index);
      this._playQueue = songs.map(s => ({ id: s.id, title: s.title, artist: s.artist, duration: s.duration }));
      this._playSong(idx);
    };
  },

  // ==================== ARTISTS VIEW ====================
  async _loadArtists() {
    const $ = this._$.bind(this);
    try {
      const res = await fetch(this._api('/api/artists'));
      const artists = await res.json();
      const container = $('artist-list');
      container.innerHTML = '';
      $('artist-songs-view').classList.add('hidden');
      $('artist-list').classList.remove('hidden');
      artists.forEach(a => {
        const div = document.createElement('div');
        div.className = 'card-item';
        div.innerHTML = `<span class="card-name">${a.name}</span><span class="card-meta">${a.song_count}首</span>`;
        div.addEventListener('click', () => this._showArtistSongs(a.name));
        container.appendChild(div);
      });
    } catch (e) { console.error(e); }
  },

  async _showArtistSongs(artist) {
    const $ = this._$.bind(this);
    $('artist-list').classList.add('hidden');
    $('artist-songs-view').classList.remove('hidden');
    const res = await fetch(this._api(`/api/songs?artist=${encodeURIComponent(artist)}`));
    const songs = await res.json();
    this._renderSongList($('artist-songs-list'), songs);
  },

  // ==================== ALBUMS VIEW ====================
  async _loadAlbums() {
    const $ = this._$.bind(this);
    try {
      const res = await fetch(this._api('/api/albums'));
      const albums = await res.json();
      const container = $('album-list');
      container.innerHTML = '';
      $('album-songs-view').classList.add('hidden');
      $('album-list').classList.remove('hidden');
      albums.forEach(a => {
        const div = document.createElement('div');
        div.className = 'card-item';
        div.innerHTML = `<span class="card-name">${a.name}</span><span class="card-meta">${a.artist || ''} · ${a.song_count}首</span>`;
        div.addEventListener('click', () => this._showAlbumSongs(a.name));
        container.appendChild(div);
      });
    } catch (e) { console.error(e); }
  },

  async _showAlbumSongs(album) {
    const $ = this._$.bind(this);
    $('album-list').classList.add('hidden');
    $('album-songs-view').classList.remove('hidden');
    const res = await fetch(this._api(`/api/songs?album=${encodeURIComponent(album)}`));
    const songs = await res.json();
    this._renderSongList($('album-songs-list'), songs);
  },

  // ==================== PLAYLISTS VIEW ====================
  async _loadPlaylists() {
    const $ = this._$.bind(this);
    try {
      this._loadFavorites();
      const res = await fetch(this._api('/api/playlists'));
      const playlists = await res.json();
      const container = $('playlist-list');
      container.innerHTML = '';
      playlists.forEach(p => {
        const div = document.createElement('div');
        div.className = 'playlist-item';
        div.innerHTML = `<span class="pl-name">${p.name}</span><span class="pl-count">${p.song_count}首</span>`;
        div.addEventListener('click', () => this._loadPlaylistDetail(p.id));
        container.appendChild(div);
      });
    } catch (e) { console.error(e); }
  },

  // ==================== PLAYLIST DETAIL ====================
  async _loadPlaylistDetail(plId) {
    const $ = this._$.bind(this);
    this._currentPlaylistId = plId;
    const isFav = plId === 'favorites';

    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    $('view-playlist-detail').classList.remove('hidden');

    let songs;
    if (isFav) {
      $('playlist-detail-title').innerHTML = this._svgHeartFilled + '我喜欢';
      const res = await fetch(this._api('/api/favorites'));
      songs = await res.json();
      $('playlist-actions').classList.add('hidden');
    } else {
      const res = await fetch(this._api(`/api/playlists/${plId}`));
      const data = await res.json();
      $('playlist-detail-title').textContent = data.name;
      songs = data.songs || [];
      $('playlist-actions').classList.remove('hidden');
    }
    this._renderSongList($('playlist-detail-songs'), songs, !isFav, isFav ? null : plId);
  },

  async _playAllPlaylist() {
    const $ = this._$.bind(this);
    const items = $('playlist-detail-songs').querySelectorAll('.song-item');
    if (!items.length) return;
    (async () => {
      let url = this._currentPlaylistId === 'favorites'
        ? this._api('/api/favorites')
        : this._api(`/api/playlists/${this._currentPlaylistId}`);
      const res = await fetch(url);
      const data = await res.json();
      const songs = this._currentPlaylistId === 'favorites' ? data : (data.songs || []);
      if (songs.length) {
        this._playQueue = songs.map(s => ({ id: s.id, title: s.title, artist: s.artist, duration: s.duration }));
        this._playSong(0);
      }
    })();
  },

  // ==================== MODALS ====================
  _showModal(title, bodyHTML) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    document.getElementById('modal-overlay').classList.remove('hidden');
  },

  _hideModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
  },

  _showCreatePlaylistModal() {
    this._showModal('新建歌单', `
        <input type="text" id="new-pl-name" placeholder="输入歌单名称">
        <div class="modal-actions">
            <button class="pixel-btn back" id="cancel-new-pl">取消</button>
            <button class="pixel-btn confirm" id="confirm-new-pl">新建</button>
        </div>
    `);
    document.getElementById('cancel-new-pl').addEventListener('click', () => this._hideModal());
    document.getElementById('confirm-new-pl').addEventListener('click', async () => {
      const name = document.getElementById('new-pl-name').value.trim();
      if (!name) { alert('名称不能为空'); return; }
      const res = await fetch(this._api('/api/playlists'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (res.ok) { this._hideModal(); this._loadPlaylists(); }
      else alert(data.error);
    });
  },

  _showRenamePlaylistModal() {
    const $ = this._$.bind(this);
    const currentName = $('playlist-detail-title').textContent;
    this._showModal('重命名歌单', `
        <input type="text" id="rename-input" value="${currentName}">
        <div class="modal-actions">
            <button class="pixel-btn back" id="cancel-rename">取消</button>
            <button class="pixel-btn confirm" id="confirm-rename">保存</button>
        </div>
    `);
    document.getElementById('cancel-rename').addEventListener('click', () => this._hideModal());
    document.getElementById('confirm-rename').addEventListener('click', async () => {
      const newName = document.getElementById('rename-input').value.trim();
      if (!newName) return;
      const res = await fetch(this._api(`/api/playlists/${this._currentPlaylistId}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName }),
      });
      if (res.ok) {
        this._hideModal();
        $('playlist-detail-title').textContent = newName;
      } else {
        const d = await res.json(); alert(d.error);
      }
    });
  },

  _showDeletePlaylistModal() {
    const $ = this._$.bind(this);
    this._showModal('删除歌单', `
        <p>确定要删除这个歌单吗？此操作不可撤销。</p>
        <div class="modal-actions">
            <button class="pixel-btn back" id="cancel-delete">取消</button>
            <button class="pixel-btn" id="confirm-delete" style="background:linear-gradient(180deg,#ef4444,#dc2626);color:#fff">删除</button>
        </div>
    `);
    document.getElementById('cancel-delete').addEventListener('click', () => this._hideModal());
    document.getElementById('confirm-delete').addEventListener('click', async () => {
      await fetch(this._api(`/api/playlists/${this._currentPlaylistId}`), { method: 'DELETE' });
      this._hideModal();
      this._showView('playlists');
    });
  },

  async _showAddSongModal() {
    const $ = this._$.bind(this);
    const allRes = await fetch(this._api('/api/songs'));
    const allSongs = await allRes.json();
    const plRes = await fetch(this._api(`/api/playlists/${this._currentPlaylistId}`));
    const plData = await plRes.json();
    const existingIds = new Set((plData.songs || []).map(s => s.id));
    const available = allSongs.filter(s => !existingIds.has(s.id));

    let html = '<div class="song-picker">';
    if (!available.length) html += '<p style="color:#4b5563">没有可添加的歌曲</p>';
    available.forEach(s => {
      html += `<div class="picker-item" data-song-id="${s.id}"><span>${s.title}</span><span class="picker-artist">${s.artist || ''}</span></div>`;
    });
    html += '</div>';
    this._showModal('添加到歌单', html);

    document.querySelectorAll('.picker-item').forEach(item => {
      item.addEventListener('click', async () => {
        const songId = parseInt(item.dataset.songId);
        await fetch(this._api(`/api/playlists/${this._currentPlaylistId}/songs`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ song_id: songId }),
        });
        this._hideModal();
        this._loadPlaylistDetail(this._currentPlaylistId);
      });
    });
  },

  _showClearHistoryModal() {
    this._showModal('清空历史', `
        <p>确定要清空所有播放历史吗？此操作不可撤销。</p>
        <div class="modal-actions">
            <button class="pixel-btn back" id="cancel-clear">取消</button>
            <button class="pixel-btn" id="confirm-clear" style="background:linear-gradient(180deg,#ef4444,#dc2626);color:#fff">清空</button>
        </div>
    `);
    document.getElementById('cancel-clear').addEventListener('click', () => this._hideModal());
    document.getElementById('confirm-clear').addEventListener('click', async () => {
      await fetch(this._api('/api/history'), { method: 'DELETE' });
      this._hideModal();
      this._loadHistory();
    });
  },

  // ==================== HISTORY VIEW ====================
  async _loadHistory() {
    const $ = this._$.bind(this);
    try {
      const res = await fetch(this._api('/api/history'));
      const records = await res.json();
      const container = $('history-list');
      if (!records.length) {
        container.innerHTML = '<div class="empty-state">暂无播放记录</div>';
        return;
      }
      let html = '';
      records.forEach((r, i) => {
        if (!r.song) return;
        const t = new Date(r.played_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
        html += `
        <div class="song-item" data-song-id="${r.song.id}" data-index="${i}">
            <span class="song-num">${i + 1}</span>
            <div class="song-info">
                <span class="song-name">${r.song.title}</span>
                <span class="song-sub">${r.song.artist || ''} · ${t}</span>
            </div>
            <span class="song-dur">${this._formatTime(r.song.duration)}</span>
            <span></span>
        </div>`;
      });
      container.innerHTML = html;
      container.querySelectorAll('.song-item').forEach(row => {
        row.addEventListener('click', () => {
          const idx = parseInt(row.dataset.index);
          this._playQueue = records.filter(r => r.song).map(r => ({
            id: r.song.id, title: r.song.title, artist: r.song.artist, duration: r.song.duration
          }));
          this._playSong(idx);
        });
      });
    } catch (e) { console.error(e); }
  },

  // ==================== FOLDERS VIEW ====================
  async _loadFolders() {
    if (this._foldersController) this._foldersController.abort();
    this._foldersController = new AbortController();
    const $ = this._$.bind(this);
    try {
      const res = await fetch(this._api('/api/folders'), { signal: this._foldersController.signal });
      const folders = await res.json();
      const container = $('folder-list');
      container.innerHTML = '';
      if (!folders.length) {
        container.innerHTML = '<div class="empty-state">还没有添加文件夹</div>';
        return;
      }
      folders.forEach(f => {
        const div = document.createElement('div');
        div.className = 'folder-item';
        div.innerHTML = `<span class="folder-path" title="${f.folder_path}">${f.folder_path}</span><span class="folder-del" data-id="${f.id}">✕</span>`;
        container.appendChild(div);
      });
      container.querySelectorAll('.folder-del').forEach(btn => {
        btn.addEventListener('click', async () => {
          const fid = btn.dataset.id;
          await fetch(this._api(`/api/folders/${fid}`), { method: 'DELETE' });
          this._loadFolders();
          this._loadSongs();
        });
      });
    } catch (e) {
      if (e.name !== 'AbortError') console.error(e);
    }
  },

  async _handleAddFolder() {
    if (window.gbaAPI) {
      const result = await window.gbaAPI.openFolder();
      if (!result.canceled && result.folderPath) {
        await this._addFolder(result.folderPath);
      }
    } else {
      this._showModal('添加文件夹', `
          <input type="text" id="folder-path-input" placeholder="输入完整路径" style="margin-top:8px">
          <div class="modal-actions">
              <button class="pixel-btn back" id="cancel-folder">取消</button>
              <button class="pixel-btn confirm" id="confirm-add-folder">确认添加</button>
          </div>
      `);
      document.getElementById('cancel-folder').addEventListener('click', () => this._hideModal());
      document.getElementById('confirm-add-folder').addEventListener('click', () => {
        const p = document.getElementById('folder-path-input').value.trim();
        if (p) this._addFolder(p);
      });
    }
  },

  async _addFolder(path) {
    const res = await fetch(this._api('/api/folders'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folder_path: path }),
    });
    const data = await res.json();
    if (res.ok) { this._hideModal(); this._loadFolders(); this._loadSongs(); this._loadFavorites(); }
    else alert(data.error);
  },

  async _handleScan() {
    const $ = this._$.bind(this);
    $('scan-btn').textContent = '扫描中...';
    $('scan-btn').disabled = true;
    try {
      const res = await fetch(this._api('/api/folders/scan'), { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        $('status-title').textContent = data.message;
        this._loadSongs();
        this._loadFavorites();
      } else {
        $('status-title').textContent = data.error;
      }
    } catch (e) {
      $('status-title').textContent = '扫描失败';
    } finally {
      $('scan-btn').textContent = '扫描全部';
      $('scan-btn').disabled = false;
      setTimeout(() => {
        $('status-title').textContent = 'GBA 音乐播放器';
      }, 3000);
    }
  },
};

// Expose globally for use as classic script
window.GBAComponent = GBAComponent;

