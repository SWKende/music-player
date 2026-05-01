const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');
const { writablePath, HISTORY_LIMIT } = require('./config');

let db = null;

async function initDatabase() {
  const SQL = await initSqlJs();
  const dbPath = writablePath('music.db');

  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA journal_mode=WAL');
  db.run('PRAGMA busy_timeout=5000');
  db.run('PRAGMA synchronous=NORMAL');
  db.run('PRAGMA cache_size=-64000');
  db.run('PRAGMA mmap_size=268435456');

  db.run(`CREATE TABLE IF NOT EXISTS songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    file_path TEXT NOT NULL UNIQUE,
    filename TEXT NOT NULL,
    title TEXT NOT NULL,
    artist TEXT,
    album TEXT,
    duration REAL,
    format TEXT,
    cover_path TEXT,
    folder_path TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS music_folders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    folder_path TEXT NOT NULL UNIQUE,
    added_at TEXT DEFAULT (datetime('now'))
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS playlists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    is_favorite INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS playlist_songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    playlist_id INTEGER NOT NULL REFERENCES playlists(id),
    song_id INTEGER NOT NULL REFERENCES songs(id),
    position INTEGER,
    added_at TEXT DEFAULT (datetime('now')),
    UNIQUE(playlist_id, song_id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS playback_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    song_id INTEGER NOT NULL REFERENCES songs(id),
    played_at TEXT DEFAULT (datetime('now'))
  )`);

  ensureFavoritePlaylist();
  saveDatabase();
  return db;
}

function getDb() {
  return db;
}

function saveDatabase() {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  const dbPath = writablePath('music.db');
  fs.writeFileSync(dbPath, buffer);
}

function closeDatabase() {
  if (db) {
    saveDatabase();
    db.close();
    db = null;
  }
}

function ensureFavoritePlaylist() {
  const row = db.exec("SELECT id FROM playlists WHERE is_favorite = 1 LIMIT 1");
  if (!row.length || !row[0].values.length) {
    db.run("INSERT INTO playlists (name, is_favorite) VALUES (?, 1)", ['我喜欢']);
  }
}

function rowsToObjects(columns, values) {
  return values.map(row => {
    const obj = {};
    columns.forEach((col, i) => { obj[col] = row[i]; });
    return obj;
  });
}

function queryAll(sql, params = []) {
  const result = db.exec(sql, params);
  if (!result.length) return [];
  return rowsToObjects(result[0].columns, result[0].values);
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows[0] || null;
}

function run(sql, params = []) {
  db.run(sql, params);
  return { lastInsertRowid: db.exec("SELECT last_insert_rowid()")[0].values[0][0] };
}

// --- Song CRUD ---

function insertSong(song) {
  const result = run(
    `INSERT INTO songs (file_path, filename, title, artist, album, duration, format, cover_path, folder_path)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [song.file_path, song.filename, song.title, song.artist, song.album, song.duration, song.format, song.cover_path, song.folder_path]
  );
  return result.lastInsertRowid;
}

function upsertSong(song) {
  const existing = queryOne("SELECT id FROM songs WHERE file_path = ?", [song.file_path]);
  if (existing) {
    run(
      `UPDATE songs SET filename=?, title=?, artist=?, album=?, duration=?, format=?, folder_path=? WHERE id=?`,
      [song.filename, song.title, song.artist, song.album, song.duration, song.format, song.folder_path, existing.id]
    );
    return existing.id;
  }
  return insertSong(song);
}

function getSong(id) {
  return queryOne("SELECT * FROM songs WHERE id = ?", [id]);
}

function getAllSongs(filters = {}) {
  let sql = "SELECT * FROM songs WHERE folder_path IN (SELECT folder_path FROM music_folders)";
  const params = [];

  if (filters.search) {
    sql += " AND (title LIKE ? OR artist LIKE ? OR album LIKE ?)";
    const pattern = `%${filters.search}%`;
    params.push(pattern, pattern, pattern);
  }
  if (filters.artist) {
    sql += " AND artist = ?";
    params.push(filters.artist);
  }
  if (filters.album) {
    sql += " AND album = ?";
    params.push(filters.album);
  }
  if (filters.folder) {
    sql += " AND folder_path = ?";
    params.push(filters.folder);
  }

  sql += " ORDER BY title";
  return queryAll(sql, params);
}

function deleteSong(id) {
  run("DELETE FROM playlist_songs WHERE song_id = ?", [id]);
  run("DELETE FROM playback_history WHERE song_id = ?", [id]);
  run("DELETE FROM songs WHERE id = ?", [id]);
}

function getSongsByFolder(folderPath) {
  return queryAll("SELECT * FROM songs WHERE folder_path = ?", [folderPath]);
}

// --- MusicFolder CRUD ---

function addFolder(folderPath) {
  const result = run("INSERT INTO music_folders (folder_path) VALUES (?)", [folderPath]);
  return { id: result.lastInsertRowid, folder_path: folderPath };
}

function getFolders() {
  return queryAll("SELECT * FROM music_folders ORDER BY added_at DESC");
}

function getFolder(id) {
  return queryOne("SELECT * FROM music_folders WHERE id = ?", [id]);
}

function removeFolder(id) {
  const folder = getFolder(id);
  if (!folder) return;
  const songs = getSongsByFolder(folder.folder_path);
  for (const song of songs) {
    run("DELETE FROM playlist_songs WHERE song_id = ?", [song.id]);
  }
  run("DELETE FROM songs WHERE folder_path = ?", [folder.folder_path]);
  run("DELETE FROM music_folders WHERE id = ?", [id]);
}

// --- Playlist CRUD ---

function createPlaylist(name) {
  const result = run("INSERT INTO playlists (name) VALUES (?)", [name]);
  return { id: result.lastInsertRowid, name };
}

function getPlaylists() {
  const playlists = queryAll(
    "SELECT * FROM playlists WHERE is_favorite = 0 ORDER BY created_at DESC"
  );
  return playlists.map(p => {
    const count = queryOne("SELECT COUNT(*) as cnt FROM playlist_songs WHERE playlist_id = ?", [p.id]);
    return { ...p, song_count: count ? count.cnt : 0 };
  });
}

function getPlaylist(id) {
  return queryOne("SELECT * FROM playlists WHERE id = ?", [id]);
}

function renamePlaylist(id, newName) {
  run("UPDATE playlists SET name = ? WHERE id = ?", [newName, id]);
  return getPlaylist(id);
}

function deletePlaylist(id) {
  run("DELETE FROM playlist_songs WHERE playlist_id = ?", [id]);
  run("DELETE FROM playlists WHERE id = ?", [id]);
}

function getPlaylistSongs(playlistId) {
  return queryAll(
    `SELECT ps.id as playlist_song_id, s.*
     FROM playlist_songs ps
     JOIN songs s ON s.id = ps.song_id
     WHERE ps.playlist_id = ?
     ORDER BY ps.added_at`,
    [playlistId]
  );
}

// --- PlaylistSong operations ---

function addSongToPlaylist(playlistId, songId) {
  const existing = queryOne(
    "SELECT id FROM playlist_songs WHERE playlist_id = ? AND song_id = ?",
    [playlistId, songId]
  );
  if (existing) return null;
  const result = run(
    "INSERT INTO playlist_songs (playlist_id, song_id) VALUES (?, ?)",
    [playlistId, songId]
  );
  return { id: result.lastInsertRowid, playlist_id: playlistId, song_id: songId };
}

function removeSongFromPlaylist(playlistId, songId) {
  run("DELETE FROM playlist_songs WHERE playlist_id = ? AND song_id = ?", [playlistId, songId]);
}

// --- Favorites ---

function getFavorites() {
  const fav = queryOne("SELECT id FROM playlists WHERE is_favorite = 1 LIMIT 1");
  if (!fav) return [];
  return queryAll(
    `SELECT s.* FROM playlist_songs ps
     JOIN songs s ON s.id = ps.song_id
     WHERE ps.playlist_id = ?
     ORDER BY ps.added_at DESC`,
    [fav.id]
  );
}

function toggleFavorite(songId) {
  let fav = queryOne("SELECT id FROM playlists WHERE is_favorite = 1 LIMIT 1");
  if (!fav) {
    run("INSERT INTO playlists (name, is_favorite) VALUES (?, 1)", ['我喜欢']);
    fav = queryOne("SELECT id FROM playlists WHERE is_favorite = 1 LIMIT 1");
  }

  const existing = queryOne(
    "SELECT id FROM playlist_songs WHERE playlist_id = ? AND song_id = ?",
    [fav.id, songId]
  );
  if (existing) {
    run("DELETE FROM playlist_songs WHERE id = ?", [existing.id]);
    return { favorited: false };
  } else {
    run("INSERT INTO playlist_songs (playlist_id, song_id) VALUES (?, ?)", [fav.id, songId]);
    return { favorited: true };
  }
}

// --- PlaybackHistory ---

function addHistory(songId) {
  const last = queryOne("SELECT * FROM playback_history ORDER BY played_at DESC LIMIT 1");
  if (last && last.song_id === songId) {
    run("UPDATE playback_history SET played_at = datetime('now') WHERE id = ?", [last.id]);
    saveDatabase();
    return getHistoryRecord(last.id);
  }

  const total = queryOne("SELECT COUNT(*) as cnt FROM playback_history");
  if (total && total.cnt >= HISTORY_LIMIT) {
    const excess = total.cnt - HISTORY_LIMIT + 1;
    run(`DELETE FROM playback_history WHERE id IN (
      SELECT id FROM playback_history ORDER BY played_at ASC LIMIT ?
    )`, [excess]);
  }

  const result = run("INSERT INTO playback_history (song_id) VALUES (?)", [songId]);
  saveDatabase();
  return getHistoryRecord(result.lastInsertRowid);
}

function getHistoryRecord(id) {
  return queryOne(
    `SELECT h.*, s.title as song_title, s.artist as song_artist,
     s.album as song_album, s.duration as song_duration, s.cover_path as song_cover_path
     FROM playback_history h
     LEFT JOIN songs s ON s.id = h.song_id
     WHERE h.id = ?`,
    [id]
  );
}

function getHistory(limit = HISTORY_LIMIT) {
  return queryAll(
    `SELECT h.*, s.title as song_title, s.artist as song_artist,
     s.album as song_album, s.duration as song_duration, s.cover_path as song_cover_path,
     s.file_path as song_file_path, s.filename as song_filename, s.format as song_format
     FROM playback_history h
     LEFT JOIN songs s ON s.id = h.song_id
     ORDER BY h.played_at DESC
     LIMIT ?`,
    [limit]
  );
}

function clearHistory() {
  run("DELETE FROM playback_history");
  saveDatabase();
}

module.exports = {
  initDatabase,
  getDb,
  saveDatabase,
  closeDatabase,
  queryAll,
  queryOne,
  run,
  insertSong,
  upsertSong,
  getSong,
  getAllSongs,
  deleteSong,
  getSongsByFolder,
  addFolder,
  getFolders,
  getFolder,
  removeFolder,
  createPlaylist,
  getPlaylists,
  getPlaylist,
  renamePlaylist,
  deletePlaylist,
  getPlaylistSongs,
  addSongToPlaylist,
  removeSongFromPlaylist,
  getFavorites,
  toggleFavorite,
  addHistory,
  getHistory,
  clearHistory,
};
