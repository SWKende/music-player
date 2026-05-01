## Why

The current GBA music player only shows a compact now-playing bar with a 28x28px cover thumbnail. There is no way to view full song details, album art, or lyrics while playing. Users want to see synchronized lyrics displayed while listening to music, similar to Apple Music or Spotify's lyrics view.

## What Changes

- **New Detail Panel UI**: A slide-up panel that appears when clicking the mini player's cover image, showing:
  - Large album cover (dynamically sized to fit panel)
  - Song title and artist
  - Scrolling lyrics display
  - Panel smoothly animates from bottom (hidden) to full height

- **Lyrics Extraction**: Backend support for extracting embedded lyrics from audio files:
  - ID3v2 USLT (unsynchronized lyrics)
  - ID3v2 SYLT (synchronized lyrics with timestamps)
  - Lyrics3v2 tags
  - Graceful fallback when no lyrics available

- **New API Endpoint**: `GET /api/songs/:id/lyrics` returns:
  - Lyrics text (plain or synchronized with timestamps)
  - Whether lyrics are synchronized
  - Format type

- **Interaction Behavior**:
  - Click mini player cover: expand detail panel
  - Click cover again (or back): collapse detail panel
  - Main content remains scrollable but hidden under panel when expanded
  - Mini player bar always remains visible at bottom

## Capabilities

### New Capabilities

- `lyrics-display`: UI panel that slides up from bottom of screen showing song details and lyrics. Includes cover image, song metadata, and lyrics text area. Supports both synchronized (with timestamps) and unsynchronized lyrics.
- `lyrics-parsing`: Backend capability to parse lyrics from multiple audio file formats (ID3v2 USLT/SYLT, Lyrics3v2). Provides unified lyrics data structure regardless of source format.

### Modified Capabilities

- `backend-api`: Adds new `/api/songs/:id/lyrics` endpoint to serve lyrics data.

## Impact

- **Frontend**: New detail panel HTML/CSS in `gba-shell.html`/`gba-shell.css`, new JavaScript methods in `gba-shell.js`
- **Backend**: New lyrics parsing service, new API route in `server/routes/`
- **Dependencies**: `music-metadata` library already used for metadata parsing — will need to verify it supports lyrics extraction (or add additional library)
