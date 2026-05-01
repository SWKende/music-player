## Purpose

Cover art extraction, storage, and serving for the GBA Music Player.

## Requirements

### Requirement: Covers stored in writable user data directory
The system SHALL store extracted cover art files in the writable user data directory.

#### Scenario: Cover extraction writes to data directory
- **WHEN** a song's embedded cover art is extracted during scanning
- **THEN** the cover file is saved to `writablePath('covers/{song_id}.{ext}')`
- **AND** the database `cover_path` stores a relative path like `covers/{song_id}.jpg`

#### Scenario: Default cover in data directory
- **WHEN** the application starts and no default cover exists
- **THEN** `default.png` is created in `writablePath('covers/default.png')`

### Requirement: Covers served via API route
The system SHALL serve cover art files through the `/api/songs/:id/cover` Express route.

#### Scenario: Cover API resolves data directory path
- **WHEN** a request is made to `/api/songs/:id/cover`
- **THEN** the route resolves `song.cover_path` relative to the writable data directory
- **AND** the cover image file is returned with appropriate content type

#### Scenario: Default cover fallback
- **WHEN** a song has no cover or the cover file is missing
- **THEN** the route returns `default.png` from the writable data directory

### Requirement: Default cover served via API route
The system SHALL serve the default cover through `/api/default-cover`.

#### Scenario: Default cover route
- **WHEN** a request is made to `/api/default-cover`
- **THEN** the route returns `default.png` from the writable data directory

### Requirement: Cover cleanup uses correct path
The system SHALL correctly resolve cover file paths when deleting songs from a folder.

#### Scenario: Delete cover on folder removal
- **WHEN** a music folder is removed
- **THEN** each song's cover file is deleted from the writable data directory

### Requirement: Covers directory created on startup
The system SHALL ensure the covers directory exists before any cover operation.

#### Scenario: Directory auto-creation
- **WHEN** the application starts
- **THEN** `writablePath('covers/')` directory is created if it does not exist
