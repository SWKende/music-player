## Context

当前 GBA 掌机本体（`.gba-shell`）深度耦合在 `index.html` 和全量合并的 `style.css` 中：
- `body` 承担星空背景样式 + flex 居中双重职责
- `.gba-container` 依赖 body 的 flex 布局才能居中
- `.gba-shell` 及所有子元素的 CSS 全部写在同一个 `style.css` 中，无法独立使用

目标是将其重构为可嵌入任意 DOM 容器的独立组件。

## Goals / Non-Goals

**Goals:**
- `.gba-shell` 成为完全自包含的组件，可挂载到任意页面
- 提供简洁的 `mount(container, options)` API
- 组件不依赖父级 body 的任何样式（背景、flex 居中）
- 原 app 视觉和功能保持 100% 一致

**Non-Goals:**
- 不改变现有 API 接口（后端 `/api/*` 不变）
- 不实现 SSR / 跨进程隔离
- 不提供主题定制 API（未来可扩展）

## Decisions

### Decision 1: 文件结构

**选择**：每个组件资源独立为单独文件（HTML + CSS + JS），而非单文件组件

**理由**：
- 与现有项目风格一致（项目已有 `server/`、`static/` 目录分离）
- CSS/HTML 可独立加载或内联，灵活度高
- 便于调试和维护

**替代方案**：
- 单 `.js` 文件包含所有 HTML/CSS：增加打包复杂度，不必要

### Decision 2: CSS 分离策略

**选择**：拆分为 `app.css`（app 层级）和 `gba-shell.css`（组件私有）

**理由**：
- `body` 的星空背景是 app 装饰，不属于掌机本体
- `.gba-container` 的 flex 居中是 hosting 逻辑，不是组件私有
- 组件 CSS 以 `.gba-shell` 为根选择器，完全不污染全局

**拆出内容**：
- `app.css`：`body`、`body::before`（星点动画）、`.gba-container`、`.modal-overlay`
- `gba-shell.css`：`gba-shell` 及其所有子元素的样式

### Decision 3: JS 模块化

**选择**：将 `app.js` 中所有视图逻辑移入 `gba-shell.js`，原 `app.js` 简化为 bootstrap

**理由**：
- `app.js` 当前操作 DOM 全局 ID，无状态隔离
- 移入组件后，状态私有化，避免全局污染
- 组件 JS 通过 `mount()` 接收容器，事件监听器绑定到克隆 DOM 上

**API 设计**：
```javascript
export const GBAComponent = {
  mount(container, options = {}) { /* 克隆模板、注样式、绑事件 */ },
  init() { /* loadSongs(), loadFavorites() */ },
  destroy() { /* 清理 DOM 和事件监听器 */ }
};
```

### Decision 4: 音频元素归属

**选择**：`<audio id="audio-player">` 保留在 `index.html`（app 层级），组件 JS 通过 ID 获取引用

**理由**：
- 音频播放是 app 全局状态，跨视图共享
- 避免组件与 audio 元素紧耦合
- 改动最小化，风险可控

## Risks / Trade-offs

| 风险 | 缓解 |
|------|------|
| CSS 选择器冲突（如父页面也定义了 `.screen-bezel`） | 组件所有样式以 `.gba-shell` 为根，天然隔离 |
| 字体加载（Google Fonts） | 在 `gba-shell.css` 顶部添加 `@import` |
| `window.gbaAPI`（Electron preload） | 保持 `window.gbaAPI` 全局访问，组件 JS 继续使用 |

## Migration Plan

采用**平行切换**策略，确保每个阶段都有可回滚点：

1. **阶段一**：创建组件文件，不修改现有代码
   - 新建 `renderer/components/gba-shell/` 及 3 个新文件
   - 新建 `static/css/app.css`
   - `style.css` 保持原样，`index.html` 保持原样

2. **阶段二**：CSS 分离（`style.css` → `app.css` + `gba-shell.css`）
   - 将样式规则分别提取到新文件
   - 在 `index.html` 引入新 CSS，确认渲染正确后删除 `style.css` 中已迁移规则

3. **阶段三**：HTML 模板化
   - 将 `index.html` 中内联 `.gba-shell` HTML 替换为 `<div id="gba-host">`
   - 引入 `gba-shell.js` 模块并调用 mount/init

4. **阶段四**：JS 组件化
   - 将 `app.js` 逻辑移入 `gba-shell.js`，简化为 bootstrap
   - 验证全部功能正常后完成切换

5. **回滚方案**：任何阶段均可通过恢复 `index.html` 和 `style.css` 到上一版本快速回滚
