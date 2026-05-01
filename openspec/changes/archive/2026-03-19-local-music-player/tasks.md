## 1. 项目初始化与依赖

- [x] 1.1 创建项目目录结构（`app/`, `app/routes/`, `app/services/`, `app/templates/`, `static/css/`, `static/js/`, `static/covers/`, `data/`）
- [x] 1.2 创建 `requirements.txt`（Flask, Flask-SQLAlchemy, mutagen）
- [x] 1.3 创建 `config.py`（数据库路径、音乐文件夹配置、封面存储路径）
- [x] 1.4 创建 `run.py` 启动入口
- [x] 1.5 创建 `app/__init__.py` Flask 应用工厂函数
- [x] 1.6 创建 `.gitignore`（排除 `__pycache__/`, `data/*.db`, `static/covers/`, `*.pyc`, `venv/`）
- [x] 1.7 运行 `pip install -r requirements.txt` 安装依赖

## 2. 数据库与模型

- [x] 2.1 创建 `app/models.py`，定义 SQLAlchemy 模型：`Song`, `MusicFolder`, `Playlist`, `PlaylistSong`, `PlaybackHistory`
- [x] 2.2 在 `app/__init__.py` 中初始化 SQLAlchemy，确保首次启动自动创建数据库表
- [x] 2.3 启动应用验证数据库文件 `data/music.db` 正确生成

## 3. 扫描服务（核心逻辑）

- [x] 3.1 创建 `app/services/scanner.py`，实现文件夹遍历函数，递归查找 MP3/FLAC/WAV 文件
- [x] 3.2 实现元数据解析函数（使用 mutagen），提取歌名、歌手、专辑、时长；无元数据时用文件名作为歌名（对应 spec: File missing metadata）
- [x] 3.3 实现封面提取函数，从音频文件内嵌封面保存为 `static/covers/<song_id>.jpg`（PNG 格式封面也转存为 .png）
- [x] 3.4 创建默认占位封面图 `static/covers/default.png`，用于无封面歌曲
- [x] 3.5 实现扫描主函数：遍历文件夹 → 解析元数据 → 存入数据库，支持增量扫描（跳过已存在的文件路径）
- [x] 3.6 添加异常处理：跳过损坏或无法解析的文件，记录日志（对应 spec: Scan folder with unsupported files）
- [x] 3.7 实现文件夹移除清理函数：删除文件夹记录时同步清理该文件夹下的所有歌曲（对应 spec: Remove folder）
- [x] 3.8 实现重新扫描函数：检测新增文件添加到数据库，检测已删除文件标记为不可用（对应 spec: Rescan detects new/removed files）

## 4. 扫描 API

- [x] 4.1 创建 `app/routes/scanner.py`，注册蓝图
- [x] 4.2 实现 `POST /api/folders` — 添加音乐文件夹，校验路径存在性（对应 spec: Add valid/invalid folder），检查重复（对应 spec: Add duplicate folder）
- [x] 4.3 实现 `DELETE /api/folders/<id>` — 移除文件夹及其歌曲（对应 spec: Remove folder）
- [x] 4.4 实现 `POST /api/folders/scan` — 触发扫描（对应 spec: Scan folder with supported files）
- [x] 4.5 在应用工厂中注册 scanner 蓝图

## 5. 播放 API

- [x] 5.1 创建 `app/routes/playback.py`，注册蓝图
- [x] 5.2 实现 `GET /api/songs/<id>/stream` — 流式传输音频文件，支持 Range 请求（进度条拖动，对应 spec: Drag progress bar）
- [x] 5.3 实现 `GET /api/songs/<id>/cover` — 返回封面图片，无封面时返回默认占位图
- [x] 5.4 在应用工厂中注册 playback 蓝图

## 6. 音乐库 API

- [x] 6.1 创建 `app/routes/library.py`，注册蓝图
- [x] 6.2 实现 `GET /api/songs` — 返回歌曲列表（对应 spec: View all songs, Song list sorted），支持 `?search=` 搜索（对应 spec: Search by keyword / Search with no results）、`?artist=` 筛选（对应 spec: View songs by artist）、`?album=` 筛选（对应 spec: View songs by album）、`?folder=` 筛选（对应 spec: View songs by folder）
- [x] 6.3 实现 `GET /api/artists` — 返回歌手列表及歌曲数量（对应 spec: Filter artist list）
- [x] 6.4 实现 `GET /api/albums` — 返回专辑列表及歌曲数量（对应 spec: Filter album list）
- [x] 6.5 在应用工厂中注册 library 蓝图

## 7. 歌单管理 API

- [x] 7.1 创建 `app/routes/playlists.py`，注册蓝图
- [x] 7.2 实现 `GET /api/playlists` — 获取歌单列表（不含"我喜欢"）
- [x] 7.3 实现 `POST /api/playlists` — 创建歌单，校验名称非空（对应 spec: Create playlist with empty name）且不重复（对应 spec: Create playlist with duplicate name）
- [x] 7.4 实现 `GET /api/playlists/<id>` — 获取歌单详情及其歌曲列表
- [x] 7.5 实现 `PUT /api/playlists/<id>` — 重命名歌单（对应 spec: Rename playlist）
- [x] 7.6 实现 `DELETE /api/playlists/<id>` — 删除歌单（对应 spec: Delete playlist）
- [x] 7.7 实现 `POST /api/playlists/<id>/songs` — 添加歌曲到歌单，检查是否重复（对应 spec: Add duplicate to playlist）
- [x] 7.8 实现 `DELETE /api/playlists/<id>/songs/<song_id>` — 从歌单移除歌曲（对应 spec: Remove from playlist）
- [x] 7.9 在应用工厂中注册 playlists 蓝图

## 8. 收藏 API

- [x] 8.1 实现 `GET /api/favorites` — 获取"我喜欢"列表（复用 playlists 蓝图）
- [x] 8.2 实现 `POST /api/favorites/<song_id>` — 切换收藏状态（对应 spec: Add to favorites / Remove from favorites）
- [x] 8.3 首次启动时自动创建"我喜欢"特殊歌单（is_favorite=1）

## 9. 播放历史 API

- [x] 9.1 创建 `app/routes/history.py`，注册蓝图
- [x] 9.2 实现 `POST /api/history` — 记录播放，通过比较上一条历史记录的 song_id 避免连续重复记录同一首歌（对应 spec: Record on play / Avoid duplicate consecutive records）
- [x] 9.3 实现 `GET /api/history` — 返回播放历史（按时间倒序），默认限制 500 条（对应 spec: View history list / History shows song info / History exceeds limit）
- [x] 9.4 实现 `DELETE /api/history` — 清空播放历史（对应 spec: Clear all history）
- [x] 9.5 在应用工厂中注册 history 蓝图

## 10. 前端基础布局

- [x] 10.1 创建 `app/templates/base.html` — 基础模板（导航栏、侧边栏、底部播放器容器）
- [x] 10.2 创建 `static/css/style.css` — 全局样式（响应式布局、配色、播放器样式）
- [x] 10.3 创建 `app/routes/pages.py` 页面路由蓝图，注册页面路由（GET /, /playlists, /playlists/<id>, /history）

## 11. 首页 / 音乐库页面

- [x] 11.1 实现 `GET /` 页面路由，渲染 `index.html`
- [x] 11.2 创建 `app/templates/index.html` — 歌曲列表（歌名、歌手、专辑、时长）、搜索框（对应 spec: Search by keyword）
- [x] 11.3 实现歌手/专辑/文件夹 Tab 筛选视图（对应 spec: Filter artist list / Filter album list / Filter folder list）
- [x] 11.4 在 `static/js/app.js` 中实现：从 API 加载歌曲列表并渲染（对应 spec: View all songs, Song list sorted）
- [x] 11.5 实现实时搜索过滤，清空搜索恢复完整列表（对应 spec: Clear search）
- [x] 11.6 实现搜索无匹配结果时显示提示文案（对应 spec: Search with no results）
- [x] 11.7 实现歌曲行点击 → 调用播放 API，更新播放器控件（对应 spec: Play song from list）
- [x] 11.8 实现歌曲行收藏按钮点击 → 切换收藏状态，按钮图标同步变化（对应 spec: Add to favorites / Remove from favorites）

## 12. 播放器控件

- [x] 12.1 在 `base.html` 底部实现固定播放栏（封面缩略图、歌名、歌手、播放/暂停、上/下一首）
- [x] 12.2 实现播放/暂停按钮切换，调用 audio.play() / audio.pause()（对应 spec: Pause playback / Resume playback）
- [x] 12.3 实现上一首/下一首按钮，切换当前播放队列中的歌曲（对应 spec: Play next song / Play previous song）
- [x] 12.4 实现当前歌曲播放完毕自动播放下一首（对应 spec: Auto play next）
- [x] 12.5 实现进度条与播放时间同步显示，支持拖动 seek（对应 spec: Drag progress bar）
- [x] 12.6 实现音量滑块实时调节音量（对应 spec: Adjust volume）
- [x] 12.7 实现静音按钮切换（对应 spec: Mute toggle）
- [x] 12.8 实现播放模式切换（列表循环/单曲循环/随机播放），按钮图标同步（对应 spec: Loop all / Single loop / Shuffle）

## 13. 歌单页面

- [x] 13.1 实现 `GET /playlists` 页面路由，渲染 `playlists.html`
- [x] 13.2 创建 `app/templates/playlists.html` — 歌单列表、"我喜欢"入口、创建歌单按钮
- [x] 13.3 实现创建歌单弹窗（输入名称、提交、校验非空和重复，对应 spec: Create playlist with name / empty / duplicate）
- [x] 13.4 实现 `GET /playlists/<id>` 页面路由，渲染 `playlist_detail.html`
- [x] 13.5 创建 `app/templates/playlist_detail.html` — 歌单内歌曲列表、"播放全部"按钮（对应 spec: Play all songs in playlist）
- [x] 13.6 实现歌单重命名交互（对应 spec: Rename playlist）
- [x] 13.7 实现歌单删除交互（含确认弹窗，对应 spec: Delete playlist）
- [x] 13.8 实现"添加歌曲到歌单"选择器（弹窗列出所有歌曲供选择，对应 spec: Add to playlist）
- [x] 13.9 实现从歌单中移除歌曲按钮（对应 spec: Remove from playlist）
- [x] 13.10 实现"我喜欢"页面（复用 playlist_detail 模板，is_favorite=1 的歌单）

## 14. 播放历史页面

- [x] 14.1 实现 `GET /history` 页面路由，渲染 `history.html`
- [x] 14.2 创建 `app/templates/history.html` — 历史列表（歌曲名、歌手、播放时间）
- [x] 14.3 实现历史记录行点击 → 播放该歌曲（对应 spec: Play song from history）
- [x] 14.4 实现清空历史按钮（含确认弹窗，对应 spec: Clear all history）

## 15. 文件夹管理 UI

- [x] 15.1 在侧边栏或设置区域实现音乐文件夹管理（添加、移除、重新扫描按钮）
- [x] 15.2 实现文件夹路径输入和有效性验证提示（对应 spec: Add invalid folder）
- [x] 15.3 实现扫描进度反馈（扫描中显示 loading 状态）

## 16. 集成测试与收尾

- [ ] 16.1 启动应用，手动测试完整流程：添加文件夹 → 扫描 → 浏览 → 播放 → 收藏 → 创建歌单 → 添加歌曲到歌单 → 查看历史
- [ ] 16.2 测试响应式布局在不同屏幕尺寸下的表现
- [ ] 16.3 测试局域网访问（通过本机 IP 地址访问）
- [ ] 16.4 修复发现的问题，完善边界情况处理
