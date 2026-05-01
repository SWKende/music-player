## Purpose

SQLite data access layer using sql.js for the GBA Music Player.

## Requirements

### Requirement: Database schema preserved
The system SHALL create the same 5 tables as the current SQLAlchemy models.

#### Scenario: Tables created on first run
- **WHEN** the application starts for the first time
- **THEN** the following tables are created:
  - `songs` (id, file_path, filename, title, artist, album, duration, format, cover_path, folder_path, created_at)
  - `music_folders` (id, folder_path, added_at)
  - `playlists` (id, name, is_favorite, created_at)
  - `playlist_songs` (id, playlist_id, song_id, position, added_at, UNIQUE(playlist_id, song_id))
  - `playback_history` (id, song_id, played_at)

### Requirement: CRUD operations for all entities
The system SHALL implement create, read, update, delete operations using raw SQL.

#### Scenario: Song operations
- **WHEN** inserting a song
- **THEN** `INSERT INTO songs (...) VALUES (...)` is executed
- **AND** `file_path` uniqueness constraint is enforced
- **AND** on conflict, the existing record is updated (upsert)

#### Scenario: Playlist operations
- **WHEN** adding a song to a playlist
- **THEN** uniqueness constraint prevents duplicates

### Requirement: Foreign key relationships maintained
The system SHALL enforce foreign key constraints.

#### Scenario: Cascade delete
- **WHEN** a song is deleted
- **THEN** all related `playlist_songs` records are deleted
- **AND** all related `playback_history` records are deleted

### Requirement: Query functions match existing API behavior
The system SHALL implement query functions that produce the same results as the current SQLAlchemy queries.

#### Scenario: Songs with filters
- **WHEN** querying songs with search parameter
- **THEN** results are filtered by title, artist, or album matching the search term

#### Scenario: History limit
- **WHEN** inserting a history record
- **THEN** if total records exceed 500, oldest records are deleted

#### Scenario: History includes song details
- **WHEN** querying playback history
- **THEN** the result JOINs with the songs table to include `song.title`, `song.artist`, `song.album`, `song.duration`
- **AND** the response format matches the existing Flask `PlaybackHistory.to_dict()` which includes nested `song` object
