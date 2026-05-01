## 1. 项目初始化

- [x] 1.1 创建 `package.json`，定义项目元数据、依赖和脚本（start, dev, build:win, build:mac）
- [x] 1.2 创建项目目录结构（electron/, server/, server/routes/, server/services/, renderer/）
- [x] 1.3 安装依赖：express, sql.js, music-metadata, sharp, electron, electron-builder
- [x] 1.4 创建 `.gitignore`，添加 node_modules/, dist/, data/

## 2. 配置与路径管理

- [x] 2.1 创建 `server/config.js`，实现 `resourcePath()` 和 `writablePath()` 双路径函数
- [x] 2.2 定义常量：SUPPORTED_EXTENSIONS, HISTORY_LIMIT
- [x] 2.3 确保 `data/` 和 `data/covers/` 目录在启动时自动创建

## 3. 数据库层

- [x] 3.1 创建 `server/db.js`，初始化 sql.js 数据库连接
- [x] 3.2 执行 PRAGMA 设置（WAL, busy_timeout, synchronous, cache_size, mmap_size）
- [x] 3.3 实现数据库表创建（songs, music_folders, playlists, playlist_songs, playback_history）
- [x] 3.4 实现 Song CRUD：insertSong, getSong, getAllSongs, deleteSong, upsertSong
- [x] 3.5 实现 MusicFolder CRUD：addFolder, getFolders, removeFolder
- [x] 3.6 实现 Playlist CRUD：createPlaylist, getPlaylists, getPlaylist, renamePlaylist, deletePlaylist
- [x] 3.7 实现 PlaylistSong 操作：addSongToPlaylist, removeSongFromPlaylist
- [x] 3.8 实现 Favorites 操作：toggleFavorite, getFavorites
- [x] 3.9 实现 PlaybackHistory 操作：addHistory, getHistory, clearHistory, enforceLimit

## 4. 音频扫描服务

- [x] 4.1 创建 `server/services/scanner.js`，实现 `findAudioFiles(folderPath)` 递归查找音频文件
- [x] 4.2 实现 `parseMetadata(filePath)` 使用 music-metadata 提取标题、艺术家、专辑、时长
- [x] 4.3 实现 `extractCover(filePath, songId)` 提取嵌入封面并保存到 writablePath('covers/')
- [x] 4.4 实现 `createDefaultCover()` 使用 sharp 创建默认封面 PNG
- [x] 4.5 实现 `scanFolder(folderPath)` 扫描文件夹并入库
- [x] 4.6 实现 `removeFolderSongs(folderPath)` 删除文件夹歌曲及其封面
- [x] 4.7 实现 `rescanFolder(folderPath)` 重新扫描检测变更

## 5. Express API 路由

- [x] 5.1 创建 `server/index.js`，初始化 Express 应用和路由注册
- [x] 5.2 创建 `server/routes/library.js`：GET /api/songs, GET /api/artists, GET /api/albums
- [x] 5.3 创建 `server/routes/playback.js`：GET /api/songs/:id/stream, GET /api/songs/:id/cover, GET /api/default-cover
- [x] 5.4 创建 `server/routes/scanner.js`：POST/GET /api/folders, DELETE /api/folders/:id, POST /api/folders/scan
- [x] 5.5 创建 `server/routes/playlists.js`：GET/POST /api/playlists, GET/PUT/DELETE /api/playlists/:id, POST/DELETE /api/playlists/:id/songs/:songId, GET /api/favorites, POST /api/favorites/:songId
- [x] 5.6 创建 `server/routes/history.js`：POST/GET/DELETE /api/history
- [x] 5.7 配置 Express 静态文件中间件和 JSON body parser

## 6. 前端改造

- [x] 6.1 创建 `renderer/index.html`，将 base.html Jinja2 模板转为静态 HTML
- [x] 6.2 更新 `static/js/app.js`，将文件夹选择按钮改为调用 `window.gbaAPI.openFolder()`
- [x] 6.3 移除 app.js 中 add-folder-btn 相关的模态框弹出逻辑
- [x] 6.4 更新默认封面 `<img>` src 从 `/static/covers/default.png` 改为 `/api/default-cover`

## 7. Electron 主进程

- [x] 7.1 创建 `electron/main.js`，实现 app ready 事件处理
- [x] 7.2 实现 Express 服务器启动（端口 18080）
- [x] 7.3 实现 BrowserWindow 创建（1280x800, min 800x600, 背景色 #0f380f）
- [x] 7.4 实现 IPC handler `dialog:openFolder` 调用 `dialog.showOpenDialog()`
- [x] 7.5 实现窗口关闭事件处理（关闭数据库、停止服务器、退出进程）
- [x] 7.6 配置开发模式 DevTools 和打包模式禁用

## 8. Electron preload 脚本

- [x] 8.1 创建 `electron/preload.js`，使用 contextBridge 暴露 `gbaAPI.openFolder`
- [x] 8.2 配置 nodeIntegration=false, contextIsolation=true

## 9. 打包配置

- [x] 9.1 在 package.json 中配置 electron-builder（appId, productName, directories, files）
- [x] 9.2 配置 Windows 打包（nsis, icon）
- [x] 9.3 配置 macOS 打包（dmg, icon）
- [x] 9.4 注：使用 sql.js 无需原生模块重编译（纯 JS/WASM）
- [ ] 9.5 创建应用图标（icon.png, icon.ico, icon.icns）— 需要用户提供图标素材

## 10. 清理与验证

- [x] 10.1 删除 Python 相关文件：config.py, run.py, app/ 目录, requirements.txt
- [x] 10.2 删除旧启动脚本：start.bat, start.sh, 启动音乐播放器.command, check_python.bat
- [x] 10.3 更新 AGENTS.md 反映新的项目结构和技术栈
- [x] 10.4 测试开发模式启动（Express 服务器 + API 端点 + HTML 页面全部通过）
- [x] 10.5 测试 Windows 构建（NSIS 安装包 88MB 构建成功，安装程序功能正常）
- [ ] 10.6 测试 macOS 构建（需在 macOS 上运行 npm run build:mac）
