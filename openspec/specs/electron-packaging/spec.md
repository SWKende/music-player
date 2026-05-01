## Purpose

Electron packaging and build configuration for the GBA Music Player.

## Requirements

### Requirement: Windows electron-builder configuration
The system SHALL provide electron-builder configuration that produces a Windows NSIS installer.

#### Scenario: Build produces installer
- **WHEN** user runs `npm run build:win`
- **THEN** electron-builder creates an `.exe` NSIS installer
- **AND** native modules (better-sqlite3) are correctly compiled

#### Scenario: Desktop shortcut created
- **WHEN** user installs the application
- **THEN** a desktop shortcut and Start Menu entry are created

### Requirement: macOS electron-builder configuration
The system SHALL provide electron-builder configuration that produces a macOS DMG and .app bundle.

#### Scenario: Build produces DMG
- **WHEN** user runs `npm run build:mac`
- **THEN** electron-builder creates a `.dmg` disk image
- **AND** the `.app` bundle can be launched by double-clicking in Finder

### Requirement: Resources bundled correctly
The system SHALL configure electron-builder to bundle all required resources.

#### Scenario: Static files included
- **WHEN** electron-builder packages the application
- **THEN** `static/`, `server/`, `renderer/` directories are included
- **AND** production `node_modules/` are included
- **AND** development files and `data/` are excluded

### Requirement: Application icon support
The system SHALL support custom application icons for both platforms.

#### Scenario: Icons applied
- **WHEN** building for Windows, the `.exe` uses the specified `.ico` file
- **WHEN** building for macOS, the `.app` bundle uses the specified `.icns` file

### Requirement: Development mode supports hot reload
The system SHALL support development mode with auto-restart on file changes.

#### Scenario: Dev mode
- **WHEN** user runs `npm run dev`
- **THEN** Electron launches with DevTools open
- **AND** changes to server/renderer code trigger restart
