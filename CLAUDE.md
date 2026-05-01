# CLAUDE.md

本文件为 Claude Code (claude.ai/code) 在本仓库中工作时提供指导。

## 项目概述

**GBA 音乐播放器** — 基于 Electron 的桌面音乐播放器，采用 Game Boy Advance 主题 UI，中文界面。

- **后端**: Node.js (Express) + sql.js (WASM 版 SQLite)
- **前端**: 原生 JavaScript（无框架）
- **端口**: Express 服务运行在 `http://localhost:18080`

## 常用命令

```bash
cd music-player

# 安装依赖（首次）
pnpm install

# 开发模式
npm start           # 启动 Electron + Express
npm run dev        # 同上，开启 DevTools

# 构建打包
npm run build:win  # Windows NSIS 安装包 → dist/
npm run build:mac  # macOS DMG → dist/
```

## 架构设计

### Electron 集成
- `electron/main.js` — 主进程：创建 BrowserWindow，并行启动 Express 服务
- `electron/preload.js` — 通过 `contextBridge` 提供安全桥接，暴露 `gbaAPI`
- 窗口无边框（frame: false），尺寸 400x720px，最小 380x520px

### Express 服务（嵌入在 Electron 中）
- `server/index.js` — Express 应用工厂，监听 18080 端口
- 路由挂载在 `/` 下：library、playback、scanner、playlists、history
- 开发模式：无缓存。生产模式：静态资源 7 天缓存

### 后端结构
```
server/
  index.js        — Express 入口
  config.js       — 路径配置（resourcePath/writablePath）、常量（PORT、SUPPORTED_EXTENSIONS、HISTORY_LIMIT）
  db.js           — sql.js 初始化、PRAGMA、CRUD、saveDatabase()
  routes/         — 薄路由封装层
  services/       — 业务逻辑（scanner.js、lyrics.js）
```

### IPC 桥接
- `window.gbaAPI.openFolder()` — 打开原生文件夹选择对话框
- `window.gbaAPI.closeApp()` — 关闭应用程序
- 其他所有通信通过 fetch 请求 localhost:18080

### 数据流
1. 用户通过 `gbaAPI.openFolder()` 选择文件夹
2. 前端 POST 到 `/api/folders` + `/scan`
3. `scanner.js` 遍历目录，通过 `music-metadata` 提取元数据，通过 `sharp` 生成封面
4. sql.js 将元数据存储在内存中，写操作后自动调用 `saveDatabase()` 持久化到 `data/music.db`

## 关键约定

### 后端（Node.js/Express）
- 使用 `require()`（CommonJS）
- 路由：每个路由模块创建 `express.Router()`
- 错误处理：`res.status(code).json({ error: "消息" })`
- 路径：只读资源用 `resourcePath()`，可写数据用 `writablePath()`
- 写操作：`db.run()` → `db.saveDatabase()`
- 支持音频格式：`.mp3`、`.flac`、`.wav`（在 config.js 中定义）

### 前端（原生 JS）
- DOM 操作：`document.getElementById()` 或 `$(id)` 辅助函数
- API 调用：`fetch()` 配合 `.then(r => r.json())`
- 界面文字使用简体中文

### 路径管理
```javascript
// 打包后路径不同
resourcePath('static')  // 只读静态资源
writablePath('covers')  // 可写数据（数据库、封面）
```

## 项目结构

```
music-player/
  electron/        — Electron 主进程 + preload
  server/          — Express 后端（routes、services、db）
  renderer/        — index.html 入口
  static/          — CSS + JS 资源
  data/            — SQLite 数据库 + 封面（已 gitignore）
  dist/            — 构建产物（已 gitignore）
```

## 测试

目前暂无测试。如需添加测试，使用 Node.js 测试框架，测试文件放在 `music-player/tests/`。
