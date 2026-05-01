## Why

GBA 音乐播放器当前以 Flask Web 应用形式运行，用户需要手动安装 Python 环境、在终端启动服务器、再打开浏览器访问。将其重写为 Electron + Node.js 桌面应用，消除环境配置门槛，实现双击即用的桌面体验，并通过 Electron 原生 API 提供跨平台文件夹选择功能。

## What Changes

- 用 Node.js（Express.js）完全重写 Flask 后端，保留全部 REST API 端点
- 用 better-sqlite3 替代 Flask-SQLAlchemy，直接操作 SQLite 数据库
- 用 music-metadata 替代 mutagen，解析音频元数据和提取封面
- 用 Electron 替代 PyWebView，提供原生桌面窗口和系统集成
- 用 electron-builder 替代 PyInstaller，打包为 Windows .exe / macOS .app
- 前端基本保持不变，仅调整文件夹选择交互（IPC 调用原生对话框）
- **BREAKING**: 移除 Python 后端和纯 Web 浏览器访问模式，仅保留 Electron 桌面应用

## Capabilities

### New Capabilities

- `desktop-launcher`: Electron 主进程窗口管理与 Express 服务器生命周期管理，包括窗口配置、IPC 通信、关闭事件处理
- `native-folder-picker`: 跨平台原生文件夹选择，通过 Electron dialog API 调用系统原生对话框，替代当前 macOS-only 的 osascript 方案
- `electron-packaging`: electron-builder 打包配置，支持 Windows NSIS 安装包和 macOS DMG
- `backend-api`: Flask 路由和业务逻辑重写为 Express.js，保留相同 REST 端点
- `data-access-layer`: SQLAlchemy ORM 重写为 better-sqlite3 直接 SQL

### Modified Capabilities

- `path-management`: 当前所有路径基于 Python `__file__` 相对路径，改为使用 Electron `app.getPath('userData')` 区分只读资源路径和可写数据路径
- `database-concurrency`: 当前使用 Flask-SQLAlchemy + SQLite 默认配置，改为 better-sqlite3 直接执行 PRAGMA（WAL, busy_timeout）
- `cover-art-storage`: 封面文件从 `static/covers/` 迁移到用户数据目录，通过 Express API 路由服务

## Impact

- **新增依赖**: `express`, `better-sqlite3`, `music-metadata`, `sharp`, `electron`, `electron-builder`
- **移除依赖**: `Flask`, `Flask-SQLAlchemy`, `mutagen`（Python 生态全部移除）
- **新增文件**: `package.json`, `electron/main.js`, `electron/preload.js`, `server/index.js`, `server/config.js`, `server/db.js`, `server/routes/*.js`, `server/services/scanner.js`, `renderer/index.html`
- **删除文件**: `config.py`, `run.py`, `app/` 目录全部, `requirements.txt`, `start.bat`, `start.sh`, `启动音乐播放器.command`, `check_python.bat`
- **保留文件**: `static/css/style.css`, `static/js/app.js`（小幅修改）, `static/covers/default.png`
- **数据库**: 无需迁移，仅改变连接配置和查询方式
