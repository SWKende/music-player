## Purpose

Path resolution for development and packaged modes in the GBA Music Player.

## Requirements

### Requirement: Resource path resolution for read-only files
The system SHALL resolve paths to static assets differently in development mode versus packaged mode.

#### Scenario: Development mode resource path
- **WHEN** the application runs via `npm start` (electron .)
- **THEN** `resourcePath('static')` returns `<project>/static/`

#### Scenario: Packaged mode resource path
- **WHEN** the application runs as a packaged Electron app
- **THEN** `resourcePath('static')` returns `process.resourcesPath/static/`

### Requirement: Writable data path for user files
The system SHALL resolve paths to writable files (database, covers, logs) to a user-accessible directory.

#### Scenario: Development mode writable path
- **WHEN** the application runs via `npm start`
- **THEN** `writablePath('music.db')` returns `<project>/data/music.db`
- **AND** the `data/` directory is created if it does not exist

#### Scenario: Windows packaged writable path
- **WHEN** the application runs as a packaged app on Windows
- **THEN** `writablePath('music.db')` returns `%APPDATA%/GBAPlayer/music.db`
- **AND** the `GBAPlayer` directory is created if it does not exist

#### Scenario: macOS packaged writable path
- **WHEN** the application runs as a packaged app on macOS
- **THEN** `writablePath('music.db')` returns `~/Library/Application Support/GBAPlayer/music.db`
- **AND** the `GBAPlayer` directory is created if it does not exist

### Requirement: Express serves static files from resolved path
The system SHALL configure Express static middleware using the resource path resolver.

#### Scenario: Static files served correctly
- **WHEN** the Express server starts
- **THEN** `express.static()` is set to the resolved `static/` path
- **AND** CSS, JS, images are served correctly in both dev and packaged modes

### Requirement: Database path uses writable location
The system SHALL store the SQLite database in the writable data directory.

#### Scenario: Database created in correct location
- **WHEN** the application starts for the first time
- **THEN** `music.db` is created in the writable data directory
- **AND** better-sqlite3 opens the database at the resolved path

### Requirement: config.js centralizes all path logic
The system SHALL define `resourcePath()` and `writablePath()` in `config.js` and all modules SHALL import paths from config.

#### Scenario: Single source of truth
- **WHEN** any module needs a file path
- **THEN** it imports the path from `config.js`
- **AND** no module computes paths independently
