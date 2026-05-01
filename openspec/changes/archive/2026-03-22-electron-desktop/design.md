## Context

GBA 音乐播放器是一个基于 Flask 的 Web 音乐播放器，采用 Game Boy Advance 主题 UI。当前架构为纯 Web 应用：Flask 后端 + 原生 JS 前端 + SQLite 数据库。用户需要手动安装 Python 环境、通过终端启动服务器、再打开浏览器访问。

**当前痛点**：
- 启动需要终端 + 浏览器两个窗口
- Windows 缺少原生文件夹选择（仅 macOS 支持 osascript）
- 非技术用户配置 Python 环境门槛高
- 前端手动输入路径体验差

**约束**：
- 保留 GBA 主题 UI 不变（前端样式不改动）
- 保留 SQLite 数据库和相同的数据模型
- 保留全部 REST API 端点和功能
- 仅支持 macOS 和 Windows
- 后端用 Node.js 完全重写

## Goals / Non-Goals

**Goals:**
- 双击即用的桌面应用体验
- 跨平台原生文件夹选择对话框
- 打包为独立可执行文件，无需用户安装 Python/Node.js
- 路径系统兼容开发模式和打包模式
- SQLite 并发安全性优化
- 用 Node.js 完全替代 Python 后端

**Non-Goals:**
- 不改动前端 UI 样式和交互逻辑（除文件夹选择按钮）
- 不添加新的功能特性（仅桌面化改造 + 技术栈迁移）
- 不支持 Linux（当前范围限定 macOS + Windows）
- 不实现自动更新机制
- 不保留 Python 后端（完全替换为 Node.js）

## Decisions

### D1: Electron vs Tauri vs NW.js

**选择**: Electron

| 方案 | 体积 | 生态 | 学习曲线 | 多语言支持 |
|------|------|------|---------|-----------|
| Electron | ~150MB | 极大 | 中 | 好（原生 Node.js） |
| Tauri | ~10MB | 较小 | 高（Rust） | 需额外集成 |
| NW.js | ~150MB | 较小 | 中 | 好 |

**理由**: Electron 生态最成熟，Node.js 与后端技术栈统一（Express + better-sqlite3 + music-metadata 全部 Node.js），社区资源丰富，打包工具完善。

**备选淘汰原因**:
- Tauri: 需要 Rust 编译工具链，与 Node.js 技术栈不统一
- NW.js: 社区活跃度不如 Electron，文档和工具链较弱

### D2: 后端架构 — 内嵌 Express 服务器

**选择**: Electron 主进程启动 Express 服务器，renderer 进程通过 localhost 加载

```
Electron Main Process
├── Express Server (localhost:18080)
│   ├── /api/songs, /api/folders, /api/playlists, ...
│   ├── /api/songs/:id/stream (音频流)
│   └── /api/songs/:id/cover (封面)
├── IPC Handlers
│   └── dialog:openFolder → dialog.showOpenDialog()
└── BrowserWindow → renderer 加载 http://localhost:18080
```

**理由**:
- Express 路由与 Flask 路由一一对应，迁移成本低
- 前端 fetch 调用几乎不需要改动
- 音频流式传输天然适合 HTTP 服务
- 开发模式下可独立调试后端

### D3: 数据库 — better-sqlite3 直接 SQL

**选择**: better-sqlite3 替代 SQLAlchemy ORM

**理由**:
- better-sqlite3 是同步 API，性能极佳，且与 SQLite 原生集成最紧密
- 项目数据模型简单（5 张表），不需要 ORM 的复杂抽象
- 直接 SQL 更透明，调试更容易
- WAL 模式通过 `PRAGMA journal_mode=WAL` 直接设置

### D4: 音频元数据 — music-metadata

**选择**: music-metadata 替代 mutagen

**理由**:
- Node.js 生态中最成熟的音频元数据库
- 支持 MP3、FLAC、WAV 及几乎所有音频格式
- 内置封面提取功能（返回 cover data buffer）

### D5: 封面处理 — sharp

**选择**: sharp 用于封面图片的 resize 和格式转换

**理由**:
- Node.js 生态中性能最高的图片处理库
- 支持 JPEG/PNG 输入输出
- 可用于创建默认封面（替代 Python Pillow）

### D6: 路径策略 — Electron 内置 API

**选择**: `app.getPath('userData')` + `app.isPackaged`

```
资源路径（只读）:
  开发: music-player/static/
  打包: process.resourcesPath/static/

数据路径（可写）:
  开发: music-player/data/
  打包: app.getPath('userData') = %APPDATA%/GBAPlayer/ (Win) 或 ~/Library/Application Support/GBAPlayer/ (Mac)
```

**理由**:
- Electron 内置的 `app.getPath('userData')` 自动处理跨平台路径
- `app.isPackaged` 区分开发和打包模式
- `process.resourcesPath` 指向打包后的资源目录

### D7: 打包方案 — electron-builder

**选择**: electron-builder

**理由**:
- Electron 生态标准打包工具
- Windows: NSIS 安装包（自定义安装路径、快捷方式）
- macOS: DMG + .app bundle
- 支持代码签名（Windows Authenticode, macOS notarization）
- 自动处理 Node.js 原生模块编译（better-sqlite3）

### D8: 前端 IPC 通信 — preload + contextBridge

**选择**: 安全的 preload 脚本模式

```javascript
// preload.js
contextBridge.exposeInMainWorld('gbaAPI', {
  openFolder: () => ipcRenderer.invoke('dialog:openFolder')
});

// app.js
const result = await window.gbaAPI.openFolder();
```

**理由**:
- 遵循 Electron 安全最佳实践（nodeIntegration=false, contextIsolation=true）
- 通过 preload 脚本暴露有限的 API，而非暴露整个 Node.js
- 前端代码清晰，调用 `window.gbaAPI.openFolder()` 即可

## Risks / Trade-offs

| 风险 | 影响 | 缓解措施 |
|------|------|---------|
| Electron 打包体积 ~150MB | 用户下载时间 | 接受，这是 Electron 应用的典型体积 |
| better-sqlite3 需要原生编译 | 跨平台构建复杂度 | electron-builder 自动处理原生模块重编译 |
| 从 Python 完全迁移到 Node.js | 后端代码完全重写 | 保留全部 REST API 端点定义，确保功能一致 |
| SQLite WAL 模式产生 .wal 和 .shm 文件 | 数据库目录多出两个文件 | 正常行为，不影响功能 |
| 封面目录迁移后旧数据需要处理 | 已有封面文件丢失 | 首次启动时提示用户重新扫描音乐文件夹 |

## Migration Plan

### 实施顺序

1. 初始化 Node.js 项目（package.json、目录结构）
2. 实现数据库层（db.js, config.js，创建表、PRAGMA 配置）
3. 实现数据模型查询函数（songs、folders、playlists、history 的 CRUD）
4. 实现音频扫描服务（scanner.js：findAudioFiles, parseMetadata, extractCover）
5. 实现 Express API 路由（6 个路由模块，保留全部端点）
6. 创建 renderer/index.html（替代 Jinja2 模板）
7. 修改前端 JS：文件夹选择改为 IPC 调用，其余 fetch 调用不变
8. 实现 Electron 主进程（main.js：窗口管理、Express 启动、IPC handler）
9. 实现 preload 脚本（preload.js：安全桥接）
10. 配置 electron-builder（打包配置、图标、安装程序）
11. 删除 Python 相关文件（app/、config.py、run.py、requirements.txt 等）
12. 更新 .gitignore

### 回滚策略

- 旧代码可通过 git 恢复（`git checkout` 到之前的 commit）
- 数据库格式不变，SQLite 兼容
- 封面文件可通过重新扫描恢复

## Open Questions

- 应用图标从哪里获取？（GBA 主题风格的 icon.png/icon.ico/icon.icns）
- 是否需要代码签名？（影响用户首次启动体验）
- Electron 版本选择？（当前最新稳定版 33.x）
- Express 服务器使用固定端口 18080
