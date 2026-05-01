## Context

用户在 macOS 上管理本地音乐文件（MP3/FLAC/WAV），需要一个轻量级播放器来扫描、浏览、播放和管理音乐。当前没有数据库使用经验，也没有移动端 SDK 环境。使用 Python Flask + SQLite + 浏览器前端作为最小可行方案。

## Goals / Non-Goals

**Goals:**
- 通过浏览器访问，无需安装客户端
- 自动扫描音乐文件夹并提取元数据
- 支持歌单管理（收藏 + 自建歌单）
- 支持播放控制和历史记录
- 局域网设备可访问

**Non-Goals:**
- 不支持在线音乐流媒体
- 不支持用户认证/多用户系统
- 不做移动端原生 App
- 不支持歌词同步显示（V1）
- 不支持音频格式转换

## Decisions

### 1. 框架选择：Flask vs FastAPI

**选择：Flask**

理由：
- Flask 更轻量，模板渲染简单直接
- 本项目不需要异步支持和自动 API 文档
- Jinja2 模板引擎成熟，适合前后端不分离的架构
- 社区资源丰富，新手友好

备选方案：
- FastAPI：功能更强但对本项目偏重，自动文档功能对播放器类应用价值有限

### 2. 数据库：SQLite

**选择：SQLite（文件型数据库）**

理由：
- 零配置，无需安装数据库服务
- 数据存储为单个 `.db` 文件，备份直接拷贝
- 用户已有 Navicat Lite，可直接打开管理
- 单用户场景下并发不是问题

### 3. 元数据解析：mutagen

**选择：mutagen 库**

理由：
- 纯 Python 库，无需编译
- 支持 MP3（ID3）、FLAC（Vorbis Comment）、WAV
- 可提取歌名、歌手、专辑、时长、封面图片

### 4. 音频流式传输

**选择：Flask 的 `send_file` + `Range` 请求支持**

理由：
- 浏览器 `<audio>` 标签天然支持 Range 请求
- 支持拖动进度条（seek）功能
- 不需要额外的流媒体服务器

### 5. 前端技术

**选择：Jinja2 模板 + 原生 CSS + 原生 JS**

理由：
- 无需构建工具（Webpack/Vite）
- 无需学习前端框架
- 响应式布局用 CSS Flexbox/Grid 即可实现
- 播放器 UI 用 CSS 自定义 `<audio>` 控件

### 6. 封面图片处理

**方案：从音频文件内嵌封面提取，存为独立图片文件**

- 使用 mutagen 提取内嵌封面
- 保存到 `static/covers/` 目录，按歌曲 ID 命名
- 无封面的歌曲使用默认占位图

## 数据库设计

```sql
-- 音乐文件表
CREATE TABLE songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    file_path TEXT NOT NULL UNIQUE,
    filename TEXT NOT NULL,
    title TEXT NOT NULL,
    artist TEXT,
    album TEXT,
    duration REAL,
    format TEXT,          -- mp3/flac/wav
    cover_path TEXT,      -- 封面图片相对路径
    folder_path TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 音乐文件夹表
CREATE TABLE music_folders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    folder_path TEXT NOT NULL UNIQUE,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 歌单表（含"我喜欢"，is_favorite=1 为特殊歌单）
CREATE TABLE playlists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    is_favorite INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 歌单-歌曲关联表
CREATE TABLE playlist_songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    playlist_id INTEGER NOT NULL,
    song_id INTEGER NOT NULL,
    position INTEGER,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (playlist_id) REFERENCES playlists(id),
    FOREIGN KEY (song_id) REFERENCES songs(id),
    UNIQUE(playlist_id, song_id)
);

-- 播放历史表
CREATE TABLE playback_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    song_id INTEGER NOT NULL,
    played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (song_id) REFERENCES songs(id)
);
```

## 目录结构

```
music-player/
├── app/
│   ├── __init__.py            # Flask 应用工厂
│   ├── models.py              # SQLAlchemy 模型定义
│   ├── routes/
│   │   ├── __init__.py        # 蓝图注册汇总
│   │   ├── pages.py           # 页面路由（首页、歌单、历史等页面）
│   │   ├── library.py         # 音乐库 API（歌曲列表、搜索、筛选）
│   │   ├── scanner.py         # 扫描 API（添加/移除文件夹、执行扫描）
│   │   ├── playlists.py       # 歌单 API（CRUD、收藏）
│   │   ├── history.py         # 历史 API
│   │   └── playback.py        # 播放 API（音频流式传输）
│   ├── services/
│   │   ├── __init__.py
│   │   └── scanner.py         # 扫描核心逻辑（遍历文件、解析元数据）
│   └── templates/
│       ├── base.html          # 基础模板
│       ├── index.html         # 首页/音乐库
│       ├── playlists.html     # 歌单列表页
│       ├── playlist_detail.html # 歌单详情页
│       └── history.html       # 播放历史页
├── static/
│   ├── css/
│   │   └── style.css          # 样式
│   ├── js/
│   │   └── app.js             # 播放器逻辑、交互
│   └── covers/                # 封面图片存储
│       └── default.png        # 默认占位封面
├── data/
│   └── music.db               # SQLite 数据库
├── config.py                  # 配置
├── run.py                     # 启动入口
├── requirements.txt           # Python 依赖
└── .gitignore                 # 忽略 __pycache__/, data/*.db, covers/, venv/
```

## API 设计

| 方法 | 路径 | 功能 |
|------|------|------|
| GET | `/` | 首页（音乐库） |
| GET | `/api/songs` | 获取歌曲列表（支持筛选/搜索） |
| GET | `/api/songs/<id>/stream` | 流式传输音频文件 |
| GET | `/api/songs/<id>/cover` | 获取封面图片 |
| POST | `/api/folders` | 添加音乐文件夹 |
| DELETE | `/api/folders/<id>` | 移除音乐文件夹 |
| POST | `/api/folders/scan` | 执行扫描 |
| GET | `/api/playlists` | 获取歌单列表 |
| POST | `/api/playlists` | 创建歌单 |
| GET | `/api/playlists/<id>` | 获取歌单详情 |
| PUT | `/api/playlists/<id>` | 重命名歌单 |
| DELETE | `/api/playlists/<id>` | 删除歌单 |
| POST | `/api/playlists/<id>/songs` | 添加歌曲到歌单 |
| DELETE | `/api/playlists/<id>/songs/<song_id>` | 从歌单移除歌曲 |
| GET | `/api/favorites` | 获取"我喜欢"列表 |
| POST | `/api/favorites/<song_id>` | 切换收藏状态 |
| GET | `/api/history` | 获取播放历史 |
| DELETE | `/api/history` | 清空播放历史 |
| POST | `/api/history` | 记录播放 |

## Risks / Trade-offs

| 风险 | 缓解措施 |
|------|---------|
| 大文件夹扫描耗时长 | 后台异步扫描，前端显示进度条；增量扫描避免重复处理 |
| mutagen 解析损坏文件会报错 | try/catch 包裹解析逻辑，跳过损坏文件并记录日志 |
| 并发写入 SQLite 锁冲突 | 单用户场景基本不存在；Flask 默认单进程，如有需要可加 WAL 模式 |
| 封面图片占用磁盘空间 | 可选：限制封面尺寸（300x300），或使用 base64 内嵌到响应中 |
| 跨平台文件路径兼容 | 使用 Python `pathlib` 统一处理路径分隔符 |

## Open Questions

- 是否需要支持 ID3 标签编辑（修改歌名/歌手）？
- 扫描是否需要支持后台定时自动刷新？
- 播放器 UI 是否需要暗色模式？
