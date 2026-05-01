## Why

用户希望在本机（macOS）上搭建一个本地音乐播放器，能够扫描并播放电脑上的 MP3/FLAC/WAV 音乐文件，同时具备歌单管理、收藏和播放历史功能。目标是避免复杂的移动端开发环境配置（如 Android SDK），通过浏览器访问即可使用，局域网内手机/平板也可访问。

## What Changes

- 新建一个 Python Flask + SQLite 的本地音乐播放器 Web 应用
- 前端为响应式 HTML/CSS/JS，后端不分离，由 Flask 同时提供页面和 API
- 支持 MP3、FLAC、WAV 格式的音乐文件扫描与播放
- 支持 "我喜欢" 收藏功能和自定义歌单管理
- 支持播放历史记录
- 浏览器直接播放，无需安装客户端

## Capabilities

### New Capabilities

- `music-scanning`: 扫描指定文件夹，解析 MP3/FLAC/WAV 文件元数据（歌名、歌手、专辑、时长、封面），存入 SQLite
- `music-playback`: 通过浏览器 `<audio>` API 播放音乐，支持播放/暂停、上一首/下一首、进度条、音量控制
- `playlist-management`: 支持 "我喜欢" 收藏和自建多个歌单，歌单内可添加/移除歌曲
- `playback-history`: 记录播放历史，支持查看历史列表
- `music-library`: 音乐库浏览界面，支持按歌手、专辑、文件夹筛选查看

### Modified Capabilities

（无，这是全新项目）

## Impact

- **技术栈**: Python 3, Flask, SQLite, HTML/CSS/JS
- **依赖**: mutagen（音乐元数据解析）, Flask, Flask-SQLAlchemy
- **数据存储**: SQLite 数据库文件（`data/music.db`）
- **运行环境**: macOS（也可在 Linux/Windows 运行）
- **访问方式**: 本地浏览器 http://localhost:5000，局域网设备通过 IP 访问
