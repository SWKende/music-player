const express = require('express');
const router = express.Router();
const db = require('../db');
const { parseLyrics } = require('../services/lyrics');

router.get('/api/songs', (req, res) => {
  const { search, artist, album, folder } = req.query;
  const songs = db.getAllSongs({
    search: search?.trim(),
    artist: artist?.trim(),
    album: album?.trim(),
    folder: folder?.trim(),
  });
  res.json(songs);
});

router.get('/api/artists', (req, res) => {
  const results = db.queryAll(
    `SELECT artist as name, COUNT(id) as song_count
     FROM songs
     WHERE artist IS NOT NULL
       AND folder_path IN (SELECT folder_path FROM music_folders)
     GROUP BY artist
     ORDER BY artist`
  );
  res.json(results);
});

router.get('/api/albums', (req, res) => {
  const results = db.queryAll(
    `SELECT album as name, artist, COUNT(id) as song_count
     FROM songs
     WHERE album IS NOT NULL
       AND folder_path IN (SELECT folder_path FROM music_folders)
     GROUP BY album, artist
     ORDER BY album`
  );
  res.json(results);
});

router.get('/api/songs/:id/lyrics', async (req, res) => {
  const songId = parseInt(req.params.id);
  if (isNaN(songId)) {
    return res.status(400).json({ error: 'Invalid song ID' });
  }

  const song = db.getSong(songId);
  if (!song) {
    return res.status(404).json({ error: 'Song not found' });
  }

  try {
    const lyricsData = await parseLyrics(song.file_path);
    res.json(lyricsData);
  } catch (e) {
    console.error(`Error parsing lyrics for song ${songId}:`, e);
    res.json({ lyrics: '', synchronized: false, format: null });
  }
});

module.exports = router;
