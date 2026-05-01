## Why

当前 GBA 掌机本体（`.gba-shell`）深度耦合在 `index.html` 和 `style.css` 中，无法独立复用。将掌机抽取为独立组件后，可嵌入任意页面，不依赖 body 的 flex 居中和星空背景样式。

## What Changes

- 新建 `renderer/components/gba-shell/` 目录，包含 HTML 模板、CSS 样式、JS 模块
- 提供 `GBAComponent.mount(container, options)`、`GBAComponent.init()` 和 `GBAComponent.destroy()` API
- 重构 `index.html`：内联 `.gba-shell` 替换为 `<div id="gba-host"></div>` 并挂载组件
- CSS 拆分为 `app.css`（body 背景 + `.gba-container` 居中）和 `gba-shell.css`（组件私有样式）
- 原 app 视觉和功能保持不变，底层变为组件化架构

## Capabilities

### New Capabilities

- `gba-shell-component`：将 GBA 掌机本体抽取为可独立挂载的组件，包含 HTML 模板、CSS 样式、mount/init JS API

## Impact

- 修改：`renderer/index.html`、`static/css/style.css`
- 新增：`renderer/components/gba-shell/gba-shell.html`、`renderer/components/gba-shell/gba-shell.css`（含 Google Fonts @import）、`renderer/components/gba-shell/gba-shell.js`、`static/css/app.css`
- 依赖：`static/js/app.js` 简化为 bootstrap，原有逻辑移入组件 JS
- 无 API 变更，不影响后端 Express 服务
