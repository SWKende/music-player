## Why

当前 GBA 音乐播放器以星空渐变背景 + 闪烁星星动画为底，掌机本体居中显示。用户希望掌机独立展示——去除装饰性背景，仅保留掌机本体浮动于桌面上方。同时，由于去除窗口标题栏后无法通过系统按钮关闭应用，需要在掌机上提供关机按钮。

## What Changes

- Electron 窗口改为无边框透明窗口（`frame: false`, `transparent: true`）
- 移除 `body` 的深紫渐变背景和 `body::before` 星星动画
- 窗口尺寸缩小至掌机本体大小（约 400×720），不再预留额外空间
- GBA 掌机顶部品牌文字区域（NINTENDO 行）设为可拖动区域，支持窗口移动
- 掌机电源灯旁新增关机按钮，点击后关闭应用（`app.quit()`）
- preload 新增 `closeApp` IPC 方法暴露给渲染进程
- main 进程新增 `app:close` IPC handler

## Capabilities

### New Capabilities
- `gba-shell`: GBA 掌机 UI 组件——包括掌机外壳样式、电源关机按钮、窗口拖动区域等交互行为

### Modified Capabilities
- `desktop-launcher`: 窗口配置变更——BrowserWindow 移除标题栏、设为透明背景、调整窗口尺寸

## Impact

| 文件 | 影响类型 |
|------|----------|
| `electron/main.js` | 窗口配置修改 + 新增 IPC handler |
| `electron/preload.js` | 新增 `closeApp` API |
| `static/css/app.css` | 移除背景样式，`body` 改透明 |
| `renderer/components/gba-shell/gba-shell.css` | 新增关机按钮样式、拖动区域 no-drag 标记 |
| `renderer/components/gba-shell/gba-shell.html` | 新增关机按钮 DOM |
| `renderer/components/gba-shell/gba-shell.js` | 绑定关机按钮事件 |
