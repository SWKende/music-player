## Context

GBA 音乐播放器当前使用 Electron 有边框窗口（800×600 最小尺寸），背景为深紫渐变 + 星星闪烁动画，掌机本体居中显示。用户希望掌机独立浮动于桌面，无装饰背景，且能通过掌机自身关闭应用。

当前技术栈：Electron + Express（内嵌服务器）+ sql.js + 原生 JS 前端。所有 UI 为 CSS 实现，无图片依赖。

## Goals / Non-Goals

**Goals:**
- 窗口透明，仅显示 GBA 掌机本体
- 窗口尺寸适配掌机（约 400×720）
- 掌机顶部区域可拖动窗口
- 掌机电源灯旁有关机按钮
- 关闭时正确清理数据库和服务器资源

**Non-Goals:**
- 不改变掌机内部功能逻辑（歌曲列表、播放、收藏等）
- 不改变后端 API
- 不改变音频播放行为
- 不添加窗口最小化/最大化按钮

## Decisions

### 1. 透明窗口方案：`transparent: true` + `frame: false`

**选择**：BrowserWindow 配置 `transparent: true` 和 `frame: false`

**理由**：
- `frame: false` 去除原生标题栏和边框
- `transparent: true` 使窗口背景透明，只渲染有内容的区域
- GBA 掌机的 `.gba-shell` 有自带的 `box-shadow` 和 `border-radius`，视觉上是完整的设备形状

**替代方案考虑**：
- 保留 frame 但设置透明背景 → 不行，标题栏仍会显示
- CSS `background: transparent` 不加 transparent 选项 → 不行，Electron 默认窗口背景不透明

### 2. 窗口拖动：CSS `-webkit-app-region: drag`

**选择**：在 GBA 掌机顶部品牌文字区域（`.gba-top`）设置 `-webkit-app-region: drag`

**理由**：
- Electron 的标准无边框窗口拖动方案
- 不需要额外的 IPC 通信
- 品牌文字区域不包含交互元素，适合作为拖动区

**关键约束**：
- 拖动区域内所有可交互元素（如关机按钮）必须设置 `-webkit-app-region: no-drag`
- 否则点击事件会被拖动手势吞掉，按钮无法触发

**替代方案考虑**：
- 自定义拖动逻辑（mousedown/mousemove IPC）→ 过于复杂
- 整个窗口可拖动 → 会和按钮点击冲突

### 3. 关机按钮 IPC 流程

**选择**：preload 暴露 `closeApp()` → main 进程调用 `mainWindow.close()`

**理由**：
- 遵循现有 IPC 模式（`openFolder` 已用相同方式）
- 通过 `mainWindow.close()` 触发 `window-all-closed` 事件，复用已有的清理逻辑
- contextIsolation 保持安全隔离

**替代方案考虑**：
- 直接在渲染进程调用 `window.close()` → 在 frameless 窗口中行为不可靠
- 用 `ipcRenderer.send` 替代 `invoke` → close 不需要返回值，invoke 更规范

### 4. 窗口尺寸

**选择**：400×720，minWidth 380，minHeight 520

**理由**：
- `.gba-shell` 设有 `box-sizing: border-box`，`width: 380px` 已包含 padding（15px × 2 = 30px），实际内容区 350px
- 窗口 400px 提供 10px 每侧余量，视觉上有呼吸感
- 高度需容纳屏幕 + 控制区 + 扬声器格栅，720px 足够
- 最小尺寸 520px 匹配 CSS 中 `min-height: 520px`

## Risks / Trade-offs

- **透明窗口在某些平台上性能略差** → 影响可忽略，掌机区域不大
- **frameless 窗口失去原生窗口管理功能**（snap、任务栏右键菜单等）→ 用户已接受此需求
- **frameless + transparent 窗口无法拖拽边缘调整大小** → 窗口尺寸固定为掌机大小，用户可通过代码调整默认尺寸。若后续需要 resize，可添加 CSS 隐藏拖拽手柄
- **透明窗口在 Linux 上兼容性问题** → 项目主要面向 Windows/macOS，可接受
