## Purpose

Native folder selection dialog via Electron IPC for the GBA Music Player.

## Requirements

### Requirement: Native folder picker on all platforms
The system SHALL provide a native folder selection dialog that works on both macOS and Windows.

#### Scenario: Open folder dialog on Windows
- **WHEN** user clicks the "Add Folder" button in the folders view
- **THEN** a native Windows folder picker dialog opens immediately
- **AND** user can navigate and select a folder
- **AND** selected folder is added to the music library and scanned

#### Scenario: Open folder dialog on macOS
- **WHEN** user clicks the "Add Folder" button in the folders view
- **THEN** a native macOS folder picker dialog opens immediately
- **AND** user can navigate and select a folder
- **AND** selected folder is added to the music library and scanned

#### Scenario: Dialog cancelled
- **WHEN** user cancels the folder selection dialog
- **THEN** no folder is added
- **AND** the folders view remains unchanged

### Requirement: Secure IPC bridge for native operations
The system SHALL expose a secure bridge from renderer to main process via preload script and contextBridge.

#### Scenario: Bridge initialization
- **WHEN** the renderer process loads
- **THEN** `window.gbaAPI.openFolder` is available
- **AND** Node.js APIs are NOT directly accessible from renderer (contextIsolation=true)

#### Scenario: Browse folder via bridge
- **WHEN** renderer calls `window.gbaAPI.openFolder()`
- **THEN** main process opens a native folder dialog via `dialog.showOpenDialog()`
- **AND** returns `{canceled: false, folderPath: "/selected/folder"}` on success
- **AND** returns `{canceled: true}` on cancellation

### Requirement: Remove osascript folder browse endpoint
The system SHALL NOT implement the `/api/folders/browse` endpoint.

#### Scenario: Endpoint not implemented
- **WHEN** the new Express server starts
- **THEN** no `/api/folders/browse` route is registered

### Requirement: Remove home directory endpoint
The system SHALL NOT implement the `/api/folders/home` endpoint.

#### Scenario: Endpoint not implemented
- **WHEN** the new Express server starts
- **THEN** no `/api/folders/home` route is registered
