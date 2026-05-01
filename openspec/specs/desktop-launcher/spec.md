## Purpose

Electron main process and application lifecycle for the GBA Music Player.

## Requirements

### Requirement: Application starts as desktop window
The system SHALL launch as a native desktop window when the user double-clicks the application, without requiring a terminal or browser.

#### Scenario: Normal startup
- **WHEN** user double-clicks the application executable
- **THEN** a native window opens displaying the GBA Music Player UI
- **AND** Express backend starts automatically serving API and static files

#### Scenario: Window configuration
- **WHEN** the application window opens
- **THEN** window has minimum size of 380x520 pixels
- **AND** default size is 400x720 pixels
- **AND** window has no native title bar or frame (frameless)
- **AND** window background is transparent
- **AND** window title is "GBA 音乐播放器"

### Requirement: Express server embedded in main process
The system SHALL start the Express HTTP server in the Electron main process before creating the window.

#### Scenario: Server starts before window
- **WHEN** the Electron app is ready
- **THEN** Express server starts on port 18080
- **THEN** BrowserWindow loads the URL `http://localhost:18080`
- **AND** all API endpoints are accessible

#### Scenario: Static files served
- **WHEN** a request is made for CSS, JS, or image files
- **THEN** Express serves files from the resolved static directory

### Requirement: Application cleans up on close
The system SHALL properly clean up resources when the user closes the window.

#### Scenario: Graceful shutdown
- **WHEN** user closes the window
- **THEN** SQLite database connections are closed
- **AND** Express server is stopped
- **AND** the application process exits cleanly

### Requirement: Entry point supports both dev and packaged modes
The system SHALL detect whether it is running in development or packaged mode and configure accordingly.

#### Scenario: Development mode
- **WHEN** running via `npm start`
- **THEN** DevTools are available
- **AND** resource paths resolve relative to the source directory
- **AND** writable data paths resolve to `<project>/data/`

#### Scenario: Packaged mode
- **WHEN** running as a packaged executable
- **THEN** DevTools are disabled
- **AND** resource paths resolve to `process.resourcesPath`
- **AND** writable data paths resolve to user AppData directory

### Requirement: IPC handlers registered for native operations
The system SHALL register IPC handlers in the main process for native OS operations.

#### Scenario: Folder picker handler registered
- **WHEN** the app starts
- **THEN** IPC handler `dialog:openFolder` is registered
- **AND** renderer can invoke it via `ipcRenderer.invoke('dialog:openFolder')`
