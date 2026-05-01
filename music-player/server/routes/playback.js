const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const db = require('../db');
const { writablePath } = require('../config');

const MIME_TYPES = {
  mp3: 'audio/mpeg',
  flac: 'audio/flac',
  wav: 'audio/wav',
};

router.get('/api/songs/:id/stream', (req, res) => {
  const song = db.getSong(parseInt(req.params.id));
  if (!song) return res.status(404).json({ error: '歌曲不存在' });

  if (!fs.existsSync(song.file_path)) {
    return res.status(404).json({ error: '文件不存在' });
  }

  const stat = fs.statSync(song.file_path);
  const fileSize = stat.size;
  const mimeType = MIME_TYPES[song.format] || 'audio/mpeg';
  const range = req.headers.range;

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunkSize = end - start + 1;

    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': mimeType,
    });
    fs.createReadStream(song.file_path, { start, end }).pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': fileSize,
      'Content-Type': mimeType,
    });
    fs.createReadStream(song.file_path).pipe(res);
  }
});

router.get('/api/songs/:id/cover', (req, res) => {
  const song = db.getSong(parseInt(req.params.id));
  if (!song) return res.status(404).json({ error: '歌曲不存在' });

  if (song.cover_path) {
    const coverFile = writablePath(song.cover_path);
    if (fs.existsSync(coverFile)) {
      const ext = path.extname(coverFile).toLowerCase();
      const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png';
      res.setHeader('Content-Type', mime);
      return fs.createReadStream(coverFile).pipe(res);
    }
  }

  const defaultCover = writablePath('covers/default.png');
  if (fs.existsSync(defaultCover)) {
    res.setHeader('Content-Type', 'image/png');
    return fs.createReadStream(defaultCover).pipe(res);
  }
  res.status(404).json({ error: '封面不存在' });
});

router.get('/api/default-cover', (req, res) => {
  const defaultCover = writablePath('covers/default.png');
  if (fs.existsSync(defaultCover)) {
    res.setHeader('Content-Type', 'image/png');
    return fs.createReadStream(defaultCover).pipe(res);
  }
  res.status(404).json({ error: '默认封面不存在' });
});

module.exports = router;
