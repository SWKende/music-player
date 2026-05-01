## Purpose

Lyrics extraction service for parsing embedded lyrics from audio file metadata tags.

## Requirements

### Requirement: Lyrics API endpoint

The system SHALL provide a REST API endpoint to retrieve lyrics for a specific song.

#### Scenario: Fetch lyrics for existing song
- **WHEN** a GET request is made to `/api/songs/:id/lyrics`
- **THEN** the server returns a JSON object with `lyrics`, `synchronized`, and `format` fields
- **AND** `lyrics` contains the lyrics text as a string (lines separated by `\n`)
- **AND** `synchronized` is `true` if lyrics contain timestamps, `false` otherwise
- **AND** `format` indicates the source format (e.g., "id3v2-uslt", "id3v2-sylt", "lyrics3v2")

#### Scenario: Fetch lyrics when no lyrics embedded
- **WHEN** a GET request is made to `/api/songs/:id/lyrics` for a song with no embedded lyrics
- **THEN** the server returns `{ lyrics: "", synchronized: false, format: null }`
- **AND** the response status code is 200 (not 404)

#### Scenario: Fetch lyrics for non-existent song
- **WHEN** a GET request is made to `/api/songs/:id/lyrics` for a song ID that does not exist
- **THEN** the server returns a 404 status code
- **AND** an error message is returned in JSON format

### Requirement: Multi-format lyrics extraction

The system SHALL extract lyrics from multiple audio tag formats.

#### Scenario: Extract ID3v2 USLT lyrics
- **WHEN** an audio file contains ID3v2 Unsynchronized Lyrics (USLT) frame
- **THEN** the server SHALL parse and return the lyrics text
- **AND** `synchronized` SHALL be `false`
- **AND** `format` SHALL be "id3v2-uslt"

#### Scenario: Extract ID3v2 SYLT lyrics
- **WHEN** an audio file contains ID3v2 Synchronized Lyrics (SYLT) frame
- **THEN** the server SHALL parse and return the lyrics with timestamps
- **AND** `synchronized` SHALL be `true`
- **AND** `format` SHALL be "id3v2-sylt"

#### Scenario: Extract Lyrics3v2 lyrics
- **WHEN** an audio file contains Lyrics3v2 tag
- **THEN** the server SHALL parse and return the lyrics text
- **AND** `synchronized` SHALL be `false`
- **AND** `format` SHALL be "lyrics3v2"

#### Scenario: Priority when multiple formats present
- **WHEN** an audio file contains lyrics in multiple formats
- **THEN** the server SHALL prioritize in order: ID3v2 SYLT > ID3v2 USLT > Lyrics3v2
- **AND** return the first available format

### Requirement: Graceful fallback

The system SHALL handle extraction failures gracefully.

#### Scenario: Unsupported audio format
- **WHEN** an audio file uses an unsupported format
- **THEN** the server returns `{ lyrics: "", synchronized: false, format: null }`
- **AND** does not throw an error

#### Scenario: Corrupted audio file
- **WHEN** an audio file is corrupted and cannot be parsed
- **THEN** the server returns `{ lyrics: "", synchronized: false, format: null }`
- **AND** logs the error for debugging
