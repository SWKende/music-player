## 1. Electron 窗口配置

- [x] 1.1 修改 `electron/main.js` BrowserWindow 配置：添加 `frame: false`、`transparent: true`，移除 `backgroundColor`，设置 `width: 400`、`height: 720`、`minWidth: 380`、`minHeight: 520`
- [x] 1.2 在 `electron/main.js` 新增 IPC handler `app:close`，调用 `mainWindow.close()`
- [x] 1.3 在 `electron/preload.js` 暴露 `closeApp` 方法，通过 `ipcRenderer.invoke('app:close')`

## 2. CSS 样式修改

- [x] 2.1 修改 `static/css/app.css`：`body` 背景改为 `transparent`，删除 `body::before` 伪元素及星星动画
- [x] 2.2 修改 `renderer/components/gba-shell/gba-shell.css`：`.gba-top` 区域添加 `-webkit-app-region: drag` 实现窗口拖动
- [x] 2.3 在 `renderer/components/gba-shell/gba-shell.css` 新增 `.power-btn` 关机按钮样式，并设置 `-webkit-app-region: no-drag` 防止拖动吞掉点击

## 3. HTML 结构修改

- [x] 3.1 在 `gba-shell.html` 的 `.gba-top` 区域添加关机按钮元素

## 4. JavaScript 逻辑修改

- [x] 4.1 在 `gba-shell.js` 的 `_bindEvents()` 中绑定关机按钮点击事件，调用 `window.gbaAPI.closeApp()`
