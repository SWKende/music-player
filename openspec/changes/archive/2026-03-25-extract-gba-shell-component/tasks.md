## 1. 创建组件目录和 HTML 模板

- [x] 1.1 新建 `renderer/components/gba-shell/` 目录
- [x] 1.2 从 `renderer/index.html` 提取 `.gba-shell` 及其子树到 `gba-shell.html`

## 2. 提取组件 CSS

- [x] 2.1.1 新建 `renderer/components/gba-shell/gba-shell.css`，从 `style.css` 提取 `.gba-shell` 到 `.speaker-grille` 所有样式
- [x] 2.1.2 新建 `static/css/app.css`，从 `style.css` 提取 `body`、`body::before`、`.gba-container` 样式
- [x] 2.1.3 从 `style.css` 删除已迁移的规则（.gba-shell 及后代、body、body::before、.gba-container）
- [x] 2.2 在 `gba-shell.css` 顶部添加 Google Fonts `@import` 语句
- [x] 2.3 在 `index.html` 中引入 `app.css`

## 3. 重构 JS 为组件模块

- [x] 3.1 新建 `renderer/components/gba-shell/gba-shell.js`，将 `app.js` 中所有视图逻辑移入，封装为 `GBAComponent.mount(container, options)`、`GBAComponent.init()` 和 `GBAComponent.destroy()`
- [x] 3.2 简化原 `app.js` 为 bootstrap 脚本

## 4. 重构 index.html 使用组件

- [x] 4.1 将内联 `.gba-shell` HTML 替换为 `<div id="gba-host"></div>`
- [x] 4.2 在 `index.html` 中引入 `gba-shell.js` 模块并调用 mount/init
- [x] 4.3 确保 `<audio>` 和 `<div id="modal-overlay">` 保留在 app 层级

## 5. 验证

- [x] 5.1 运行 `npm run dev` 确认掌机正常显示、所有视图可用
- [x] 5.2 运行 `npm run build:win` 确认打包后 exe 运行正常
- [x] 5.3 确认星空背景在原 app 中仍然保留
- [x] 5.4 创建 `test-standalone.html`，仅包含空 body + `#gba-host`，验证组件可独立渲染（不依赖 app 背景）
