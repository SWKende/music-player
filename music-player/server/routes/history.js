const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/api/history', (req, res) => {
  const { song_id } = req.body;
  if (!song_id) return res.status(400).json({ error: '缺少 song_id' });

  const song = db.getSong(song_id);
  if (!song) return res.status(404).json({ error: '歌曲不存在' });

  const record = db.addHistory(song_id);

  const formatted = {
    id: record.id,
    song_id: record.song_id,
    played_at: record.played_at,
    song: {
      id: record.song_id,
      title: record.song_title,
      artist: record.song_artist,
      album: record.song_album,
      duration: record.song_duration,
      cover_path: record.song_cover_path,
    },
  };
  res.status(201).json(formatted);
});

router.get('/api/history', (req, res) => {
  const limit = parseInt(req.query.limit) || 500;
  const records = db.getHistory(limit);

  const formatted = records.map(r => ({
    id: r.id,
    song_id: r.song_id,
    played_at: r.played_at,
    song: r.song_id ? {
      id: r.song_id,
      title: r.song_title,
      artist: r.song_artist,
      album: r.song_album,
      duration: r.song_duration,
      cover_path: r.song_cover_path,
      file_path: r.song_file_path,
      filename: r.song_filename,
      format: r.song_format,
    } : null,
  }));
  res.json(formatted);
});

router.delete('/api/history', (req, res) => {
  db.clearHistory();
  res.json({ message: '播放历史已清空' });
});

module.exports = router;
