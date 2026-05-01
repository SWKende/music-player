## Purpose

Detail panel UI in the GBA Music Player shell that displays song information and lyrics.

## Requirements

### Requirement: Detail panel expand/collapse via cover click

The system SHALL display a detail panel when the user clicks the mini player's cover image, and hide it when clicking the cover again.

#### Scenario: Expand detail panel
- **WHEN** the user clicks the mini player cover image while no song is playing
- **THEN** no action occurs (detail panel only shows content for currently playing song)

#### Scenario: Expand detail panel for playing song
- **WHEN** the user clicks the mini player cover image while a song is playing
- **THEN** the detail panel slides up from the bottom with a smooth 0.3s animation
- **AND** the panel displays the song's large cover art, title, artist, and lyrics

#### Scenario: Collapse detail panel
- **WHEN** the user clicks the mini player cover image while the detail panel is expanded
- **THEN** the detail panel slides down and hides with a smooth 0.3s animation

### Requirement: Detail panel layout

The system SHALL display song details and lyrics in a vertically scrollable panel.

#### Scenario: Panel content structure
- **WHEN** the detail panel is expanded
- **THEN** it displays in order: large album cover (top), song title, artist name, and lyrics text area (bottom)
- **AND** the mini player bar remains visible at the bottom of the screen
- **AND** the main content area remains scrollable but is covered by the panel

#### Scenario: Panel height calculation
- **WHEN** the detail panel expands
- **THEN** its height fills the available space between the status bar and the mini player bar
- **AND** the lyrics area scrolls independently if content exceeds available height

### Requirement: Lyrics display

The system SHALL display lyrics fetched from the server.

#### Scenario: Display unsynchronized lyrics
- **WHEN** the server returns lyrics with `synchronized: false`
- **THEN** the lyrics are displayed as plain text, one line per paragraph

#### Scenario: Display synchronized lyrics
- **WHEN** the server returns lyrics with `synchronized: true`
- **THEN** the lyrics are displayed with timestamps preserved (for potential future karaoke feature)

#### Scenario: No lyrics available
- **WHEN** the server returns empty lyrics (`lyrics: ""`)
- **THEN** the panel displays "暂无歌词" (No lyrics available) in the lyrics area

### Requirement: Panel state persistence

The system SHALL maintain the panel's expanded/collapsed state.

#### Scenario: Song change while panel expanded
- **WHEN** the detail panel is expanded and a new song starts playing
- **THEN** the panel updates to show the new song's information and lyrics
- **AND** the panel remains in the expanded state

#### Scenario: Panel state not persisted across sessions
- **WHEN** the user closes and reopens the application
- **THEN** the panel is in the collapsed state by default
