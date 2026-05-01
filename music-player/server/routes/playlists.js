const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/api/playlists', (req, res) => {
  const playlists = db.getPlaylists();
  res.json(playlists);
});

router.post('/api/playlists', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: '歌单名称不能为空' });
  }

  const existing = db.queryOne(
    "SELECT id FROM playlists WHERE name = ? AND is_favorite = 0",
    [name.trim()]
  );
  if (existing) {
    return res.status(400).json({ error: '歌单名称已存在' });
  }

  const playlist = db.createPlaylist(name.trim());
  res.status(201).json(playlist);
});

router.get('/api/playlists/:id', (req, res) => {
  const playlist = db.getPlaylist(parseInt(req.params.id));
  if (!playlist) return res.status(404).json({ error: '歌单不存在' });

  const songs = db.getPlaylistSongs(playlist.id);
  res.json({ ...playlist, songs });
});

router.put('/api/playlists/:id', (req, res) => {
  const playlistId = parseInt(req.params.id);
  const playlist = db.getPlaylist(playlistId);
  if (!playlist) return res.status(404).json({ error: '歌单不存在' });
  if (playlist.is_favorite) {
    return res.status(400).json({ error: '不能重命名"我喜欢"' });
  }

  const { name } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: '歌单名称不能为空' });
  }

  const existing = db.queryOne(
    "SELECT id FROM playlists WHERE name = ? AND is_favorite = 0 AND id != ?",
    [name.trim(), playlistId]
  );
  if (existing) {
    return res.status(400).json({ error: '歌单名称已存在' });
  }

  const updated = db.renamePlaylist(playlistId, name.trim());
  res.json(updated);
});

router.delete('/api/playlists/:id', (req, res) => {
  const playlistId = parseInt(req.params.id);
  const playlist = db.getPlaylist(playlistId);
  if (!playlist) return res.status(404).json({ error: '歌单不存在' });
  if (playlist.is_favorite) {
    return res.status(400).json({ error: '不能删除"我喜欢"' });
  }

  db.deletePlaylist(playlistId);
  res.json({ message: '歌单已删除' });
});

router.post('/api/playlists/:id/songs', (req, res) => {
  const playlistId = parseInt(req.params.id);
  const playlist = db.getPlaylist(playlistId);
  if (!playlist) return res.status(404).json({ error: '歌单不存在' });

  const { song_id } = req.body;
  if (!song_id) return res.status(400).json({ error: '缺少 song_id' });

  const song = db.getSong(song_id);
  if (!song) return res.status(404).json({ error: '歌曲不存在' });

  const result = db.addSongToPlaylist(playlistId, song_id);
  if (!result) {
    return res.status(400).json({ error: '该歌曲已在歌单中' });
  }
  res.status(201).json(result);
});

router.delete('/api/playlists/:playlistId/songs/:songId', (req, res) => {
  const { playlistId, songId } = req.params;
  db.removeSongFromPlaylist(parseInt(playlistId), parseInt(songId));
  res.json({ message: '歌曲已从歌单移除' });
});

router.get('/api/favorites', (req, res) => {
  const favorites = db.getFavorites();
  res.json(favorites);
});

router.post('/api/favorites/:songId', (req, res) => {
  const songId = parseInt(req.params.songId);
  const song = db.getSong(songId);
  if (!song) return res.status(404).json({ error: '歌曲不存在' });

  const result = db.toggleFavorite(songId);
  res.json(result);
});

module.exports = router;
