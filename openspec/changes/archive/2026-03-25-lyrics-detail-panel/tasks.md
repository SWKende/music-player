## 1. Backend - Lyrics API

- [x] 1.1 Create lyrics parsing service at `server/services/lyrics.js`
- [x] 1.2 Add `GET /api/songs/:id/lyrics` route in `server/routes/songs.js`
- [ ] 1.3 Verify lyrics extraction with `music-metadata` library works for ID3v2 USLT/SYLT
- [ ] 1.4 Test API endpoint returns correct JSON structure for songs with/without lyrics

## 2. Frontend - Detail Panel HTML

- [x] 2.1 Add detail panel HTML structure to `gba-shell.html` inside `.screen-inner`
- [x] 2.2 Include elements: cover image container, title, artist, lyrics area with placeholder

## 3. Frontend - Detail Panel CSS

- [x] 3.1 Add `.detail-panel` base styles (position absolute, bottom aligned, z-index:6)
- [x] 3.2 Add `.detail-panel` collapsed state (`transform: translateY(100%)`)
- [x] 3.3 Add `.detail-panel.expanded` state (`transform: translateY(0)`)
- [x] 3.4 Add transition animation (`transition: transform 0.3s ease-out`)
- [x] 3.5 Add styles for panel content: cover sizing, typography, lyrics scroll area
- [ ] 3.6 Test panel appears correctly in different viewport sizes

## 4. Frontend - Detail Panel JavaScript

- [x] 4.1 Add `_detailPanelExpanded` state to `GBAComponent`
- [x] 4.2 Add click event listener on mini player cover in `_bindEvents()`
- [x] 4.3 Add `_toggleDetailPanel()` method that toggles expanded state and CSS class
- [x] 4.4 Add `_showDetailPanel()` method for expanding
- [x] 4.5 Add `_hideDetailPanel()` method for collapsing
- [x] 4.6 Add `_loadLyrics(songId)` async method that fetches `/api/songs/:id/lyrics`
- [x] 4.7 Update panel content when song changes in `_updateNowPlaying()`
- [x] 4.8 Calculate and set panel height dynamically on expand
- [ ] 4.9 Test expand/collapse animation is smooth (60fps)

## 5. Frontend - Lyrics Display

- [x] 5.1 Display lyrics text in panel when fetched successfully
- [x] 5.2 Show "暂无歌词" placeholder when lyrics are empty
- [x] 5.3 Make lyrics area scrollable independently
- [ ] 5.4 Test lyrics display for both synchronized and unsynchronized formats

## 6. Integration Testing

- [ ] 6.1 Test full flow: play song → click cover → see detail panel with lyrics
- [ ] 6.2 Test collapse: click cover again → panel slides away
- [ ] 6.3 Test song change while panel open → panel updates with new song info
- [ ] 6.4 Test with audio files that have no embedded lyrics → shows placeholder
