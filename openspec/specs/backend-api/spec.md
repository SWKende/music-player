## Purpose

Express.js REST API for the GBA Music Player backend.

## Requirements

### Requirement: All existing REST API endpoints preserved
The system SHALL implement all REST API endpoints using Express.js.

#### Scenario: Songs API
- **WHEN** a GET request is made to `/api/songs`
- **THEN** the server returns a JSON array of all songs
- **AND** supports query parameters: `search`, `artist`, `album`, `folder`

#### Scenario: Artists API
- **WHEN** a GET request is made to `/api/artists`
- **THEN** the server returns a JSON array of objects with `{name, song_count}`

#### Scenario: Albums API
- **WHEN** a GET request is made to `/api/albums`
- **THEN** the server returns a JSON array of objects with `{name, artist, song_count}`

### Requirement: Folder management endpoints
The system SHALL implement folder CRUD endpoints.

#### Scenario: List folders
- **WHEN** a GET request is made to `/api/folders`
- **THEN** the server returns a JSON array of all registered music folders

#### Scenario: Add folder
- **WHEN** a POST request is made to `/api/folders` with `{folder_path: "..."}`
- **THEN** the folder is added to the database and scanning is triggered

#### Scenario: Remove folder
- **WHEN** a DELETE request is made to `/api/folders/:id`
- **THEN** the folder and all its songs are removed

#### Scenario: Scan all folders
- **WHEN** a POST request is made to `/api/folders/scan`
- **THEN** all registered folders are scanned for new or changed audio files

### Requirement: Playlist management endpoints
The system SHALL implement full playlist CRUD endpoints.

#### Scenario: List playlists
- **WHEN** a GET request is made to `/api/playlists`
- **THEN** the server returns a JSON array of all playlists

#### Scenario: Create playlist
- **WHEN** a POST request is made to `/api/playlists` with `{name: "..."}`
- **THEN** a new playlist is created

#### Scenario: Get playlist detail
- **WHEN** a GET request is made to `/api/playlists/:id`
- **THEN** the server returns the playlist object with its songs array

#### Scenario: Rename playlist
- **WHEN** a PUT request is made to `/api/playlists/:id` with `{name: "..."}`
- **THEN** the playlist name is updated

#### Scenario: Delete playlist
- **WHEN** a DELETE request is made to `/api/playlists/:id`
- **THEN** the playlist and all its song associations are deleted

#### Scenario: Add song to playlist
- **WHEN** a POST request is made to `/api/playlists/:id/songs` with `{song_id: ...}`
- **THEN** the song is added to the playlist

#### Scenario: Remove song from playlist
- **WHEN** a DELETE request is made to `/api/playlists/:id/songs/:songId`
- **THEN** the song is removed from the playlist

### Requirement: Favorites endpoints
The system SHALL implement favorites management endpoints.

#### Scenario: Get favorites
- **WHEN** a GET request is made to `/api/favorites`
- **THEN** the server returns a JSON array of all favorited songs

#### Scenario: Toggle favorite
- **WHEN** a POST request is made to `/api/favorites/:songId`
- **THEN** the song's favorite status is toggled

### Requirement: History management endpoints
The system SHALL implement playback history endpoints.

#### Scenario: Record history
- **WHEN** a POST request is made to `/api/history` with `{song_id: ...}`
- **THEN** a history record is created and history is limited to 500 records

#### Scenario: Get history
- **WHEN** a GET request is made to `/api/history`
- **THEN** the server returns a JSON array of history records with nested song data
- **AND** supports optional `limit` query parameter

#### Scenario: Clear history
- **WHEN** a DELETE request is made to `/api/history`
- **THEN** all history records are deleted

### Requirement: Audio streaming endpoint
The system SHALL serve audio files with HTTP Range support.

#### Scenario: Stream audio
- **WHEN** a GET request is made to `/api/songs/:id/stream`
- **THEN** the audio file is streamed with correct content-type
- **AND** Range headers are supported for seeking

### Requirement: Cover art endpoints
The system SHALL serve cover art through dedicated API routes.

#### Scenario: Song cover
- **WHEN** a GET request is made to `/api/songs/:id/cover`
- **THEN** the song's cover image is returned with appropriate content type
- **AND** if no cover exists, the default cover is returned

#### Scenario: Default cover
- **WHEN** a GET request is made to `/api/default-cover`
- **THEN** the default cover image is returned

### Requirement: JSON response format preserved
The system SHALL maintain the same JSON response format as the Flask backend.

#### Scenario: Response format
- **WHEN** any API endpoint returns data
- **THEN** the JSON structure matches the existing Flask API format
