const express = require('express');
const fs = require('fs');
const router = express.Router();
const db = require('../db');
const { createDefaultCover, scanFolder, removeFolderSongs, rescanFolder } = require('../services/scanner');

router.post('/api/folders', async (req, res) => {
  const { folder_path } = req.body;
  if (!folder_path || !folder_path.trim()) {
    return res.status(400).json({ error: '文件夹路径不能为空' });
  }

  try {
    if (!fs.statSync(folder_path).isDirectory()) {
      return res.status(400).json({ error: '路径不存在或不是文件夹' });
    }
  } catch {
    return res.status(400).json({ error: '路径不存在或不是文件夹' });
  }

  const existing = db.queryOne("SELECT id FROM music_folders WHERE folder_path = ?", [folder_path]);
  if (existing) {
    return res.status(400).json({ error: '该文件夹已添加' });
  }

  const folder = db.addFolder(folder_path);
  await createDefaultCover();

  try {
    const added = await scanFolder(folder_path);
    res.status(201).json({ folder, songs_added: added });
  } catch (e) {
    res.status(500).json({ error: `扫描失败: ${e.message}` });
  }
});

router.delete('/api/folders/:id', (req, res) => {
  const folderId = parseInt(req.params.id);
  db.removeFolder(folderId);
  res.json({ message: '文件夹已移除' });
});

router.post('/api/folders/scan', async (req, res) => {
  try {
    const folders = db.getFolders();
    let totalAdded = 0;
    for (const folder of folders) {
      const { added } = await rescanFolder(folder.folder_path);
      totalAdded += added;
    }
    res.json({ message: `扫描完成，新增 ${totalAdded} 首歌曲` });
  } catch (e) {
    res.status(500).json({ error: `扫描失败: ${e.message}` });
  }
});

router.get('/api/folders', (req, res) => {
  const folders = db.getFolders();
  res.json(folders);
});

module.exports = router;
