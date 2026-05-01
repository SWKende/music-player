const fs = require('fs');
const path = require('path');
const { SUPPORTED_EXTENSIONS, writablePath } = require('../config');
const db = require('../db');

// Lazy-loaded modules (loaded only when needed, not at app startup)
let _mm = null;
let _sharp = null;

function getMusicMetadata() {
  if (!_mm) {
    _mm = require('music-metadata');
  }
  return _mm;
}

function getSharp() {
  if (!_sharp) {
    _sharp = require('sharp');
  }
  return _sharp;
}

function findAudioFiles(folderPath) {
  const audioFiles = [];
  function walk(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch { return; }
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (SUPPORTED_EXTENSIONS.has(ext)) {
          audioFiles.push(fullPath);
        }
      }
    }
  }
  walk(folderPath);
  return audioFiles;
}

async function parseMetadata(filePath) {
  const ext = path.extname(filePath).toLowerCase().replace('.', '');
  try {
    const metadata = await getMusicMetadata().parseFile(filePath, { duration: true });
    const title = metadata.common.title || path.basename(filePath, path.extname(filePath));
    const artist = metadata.common.artist || null;
    const album = metadata.common.album || null;
    const duration = metadata.format.duration ? Math.round(metadata.format.duration * 100) / 100 : null;
    return { title, artist, album, duration, format: ext };
  } catch (e) {
    console.warn(`Failed to parse ${filePath}: ${e.message}`);
    return { title: path.basename(filePath, path.extname(filePath)), artist: null, album: null, duration: null, format: ext };
  }
}

async function extractCover(filePath, songId) {
  try {
    const metadata = await getMusicMetadata().parseFile(filePath);
    if (metadata.common.picture && metadata.common.picture.length > 0) {
      const picture = metadata.common.picture[0];
      const ext = picture.format === 'image/jpeg' ? '.jpg' : '.png';
      const coverFilename = `${songId}${ext}`;
      const coversDir = writablePath('covers', '.keep').replace('/.keep', '').replace('\\.keep', '');
      fs.mkdirSync(coversDir, { recursive: true });
      const coverPath = path.join(coversDir, coverFilename);
      fs.writeFileSync(coverPath, picture.data);
      return `covers/${coverFilename}`;
    }
    return null;
  } catch (e) {
    console.warn(`Failed to extract cover from ${filePath}: ${e.message}`);
    return null;
  }
}

async function createDefaultCover() {
  const coversDir = writablePath('covers', '.keep').replace('/.keep', '').replace('\\.keep', '');
  fs.mkdirSync(coversDir, { recursive: true });
  const defaultPath = writablePath('covers/default.png');
  if (fs.existsSync(defaultPath)) return;

  await getSharp()({
    create: {
      width: 100,
      height: 100,
      channels: 3,
      background: { r: 51, g: 51, b: 51 },
    }
  }).png().toFile(defaultPath);
}

async function scanFolder(folderPath) {
  const audioFiles = findAudioFiles(folderPath);
  const existingPaths = new Set(db.queryAll("SELECT file_path FROM songs").map(s => s.file_path));
  let added = 0;

  for (const filePath of audioFiles) {
    if (existingPaths.has(filePath)) continue;

    const meta = await parseMetadata(filePath);
    let songId;
    try {
      songId = db.insertSong({
        file_path: filePath,
        filename: path.basename(filePath),
        title: meta.title,
        artist: meta.artist,
        album: meta.album,
        duration: meta.duration,
        format: meta.format,
        cover_path: null,
        folder_path: folderPath,
      });
    } catch { continue; }

    const cover = await extractCover(filePath, songId);
    if (cover) {
      db.run("UPDATE songs SET cover_path = ? WHERE id = ?", [cover, songId]);
    }
    added++;
  }

  db.saveDatabase();
  return added;
}

function removeFolderSongs(folderPath) {
  const songs = db.getSongsByFolder(folderPath);
  for (const song of songs) {
    if (song.cover_path) {
      const coverFile = writablePath(song.cover_path);
      try { fs.unlinkSync(coverFile); } catch {}
    }
  }
  db.run("DELETE FROM playlist_songs WHERE song_id IN (SELECT id FROM songs WHERE folder_path = ?)", [folderPath]);
  db.run("DELETE FROM songs WHERE folder_path = ?", [folderPath]);
  db.saveDatabase();
}

async function rescanFolder(folderPath) {
  const audioFiles = new Set(findAudioFiles(folderPath));
  const existingAll = new Set(db.queryAll("SELECT file_path FROM songs").map(s => s.file_path));
  const existingInFolder = db.getSongsByFolder(folderPath);
  const existingInFolderMap = new Map(existingInFolder.map(s => [s.file_path, s]));

  let added = 0;
  for (const filePath of audioFiles) {
    if (existingAll.has(filePath)) continue;

    const meta = await parseMetadata(filePath);
    let songId;
    try {
      songId = db.insertSong({
        file_path: filePath,
        filename: path.basename(filePath),
        title: meta.title,
        artist: meta.artist,
        album: meta.album,
        duration: meta.duration,
        format: meta.format,
        cover_path: null,
        folder_path: folderPath,
      });
    } catch { continue; }

    const cover = await extractCover(filePath, songId);
    if (cover) {
      db.run("UPDATE songs SET cover_path = ? WHERE id = ?", [cover, songId]);
    }
    added++;
  }

  let removed = 0;
  for (const [filePath, song] of existingInFolderMap) {
    if (!audioFiles.has(filePath)) {
      db.run("UPDATE songs SET title = ? WHERE id = ?", [`[已删除] ${song.title}`, song.id]);
      removed++;
    }
  }

  db.saveDatabase();
  return { added, removed };
}

module.exports = {
  findAudioFiles,
  parseMetadata,
  extractCover,
  createDefaultCover,
  scanFolder,
  removeFolderSongs,
  rescanFolder,
};
