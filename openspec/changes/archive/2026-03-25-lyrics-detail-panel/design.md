## Context

The GBA music player is an Electron-based desktop app with a GBA handheld console aesthetic. The UI is built with vanilla JS/CSS using a component-based architecture. The main UI area (`screen-inner`) contains:
- Status bar (24px, always visible)
- Main content area (`screen-content`) - scrollable, shows song lists, artists, albums, etc.
- Mini player bar (now-playing-bar, ~44px, always visible at bottom)

Currently, clicking a song starts playback and updates the mini player, but there is no way to view full song details or lyrics.

**Layout constraints (CSS from gba-shell.css):**
```
GBA Shell: 650px height (fixed)
├── screen-bezel padding: ~16px
├── screen-inner: remaining height, overflow:hidden
│   ├── status-bar: 24px (z-index:5)
│   ├── screen-content: flex:1, overflow-y:auto (z-index:5)
│   ├── now-playing-bar: ~44px, margin-top:4px (z-index:5)
│   └── screen-brand: ~12px
└── controls-area: below screen
```

## Goals / Non-Goals

**Goals:**
- Add a slide-up detail panel showing song info and lyrics
- Panel is triggered by clicking the mini player's cover image
- Panel overlays main content but mini player stays visible
- Smooth CSS transform animation for expand/collapse
- Backend API to extract and serve embedded lyrics

**Non-Goals:**
- Not implementing a full-screen mode or separate window
- Not adding karaoke-style synchronized lyrics highlighting yet (just display)
- Not adding manual lyrics input or search
- Not changing the overall GBA aesthetic

## Decisions

### 1. Panel Animation Approach

**Decision:** Use CSS `transform: translateY()` with `transition` for the slide-up effect.

**Why:**
- Hardware-accelerated, smooth 60fps animation
- Does not affect document flow
- Easy to implement with existing CSS patterns (similar to how progress bar width transitions)
- Native feel without JS animation libraries

**Implementation:**
- Panel is positioned below screen-inner by default (`translateY(100%)`)
- Clicking cover toggles `.expanded` class
- `.expanded` sets `transform: translateY(0)` with `transition: transform 0.3s ease-out`
- Mini player z-index (5) stays below panel (6) when expanded

**Alternative considered:** Using `max-height` animation - rejected because it triggers layout recalculation and is jerky.

### 2. Lyrics Parsing Location

**Decision:** Parse lyrics on the backend (Node.js/Express), serve via REST API.

**Why:**
- Audio files are on the server's filesystem (not client)
- `music-metadata` library runs on Node.js backend
- Centralized parsing logic, easier to maintain
- Client stays thin

**Implementation:**
- New `GET /api/songs/:id/lyrics` endpoint
- Server reads audio file, extracts lyrics using `music-metadata`
- Returns JSON: `{ lyrics: string, synchronized: boolean, format: string }`
- Client fetches when detail panel opens

### 3. Lyrics Data Format

**Decision:** Support multiple lyrics formats with a unified response structure.

**Why:**
- Different audio files use different lyrics tagging formats
- Need graceful fallback when no lyrics available

**Implementation:**
- `music-metadata` library supports ID3v2 USLT/SYLT natively
- Add `lyricsjs` as fallback if music-metadata doesn't extract certain formats
- Response format:
```json
{
  "lyrics": "Line 1\nLine 2\n...",
  "synchronized": false,
  "format": "id3v2-uslt"
}
```

For synchronized lyrics:
```json
{
  "lyrics": "[00:12.00]Line 1\n[00:17.50]Line 2",
  "synchronized": true,
  "format": "id3v2-sylt"
}
```

### 4. Panel HTML Structure

**Decision:** Insert detail panel as a sibling to `screen-content`, positioned before `now-playing-bar`.

**Why:**
- Natural DOM order allows proper z-index stacking
- CSS absolute/fixed positioning relative to `.screen-inner`
- Easy to calculate available height

**Implementation:**
```html
<div class="screen-inner">
  <div class="status-bar">...</div>
  <div class="screen-content">...</div>
  <div class="detail-panel" id="detail-panel">...</div>
  <div class="now-playing-bar">...</div>
  <div class="screen-brand">...</div>
</div>
```

Panel CSS:
```css
.detail-panel {
  position: absolute;
  bottom: 44px; /* above now-playing-bar */
  left: 0; right: 0;
  z-index: 6;
  transform: translateY(100%);
  transition: transform 0.3s ease-out;
  background: linear-gradient(180deg, #1a2a1a, #0f1a0f);
  /* ... */
}
.detail-panel.expanded {
  transform: translateY(0);
}
```

### 5. Panel Height Calculation

**Decision:** Calculate panel height dynamically at runtime.

**Why:**
- GBA shell has responsive variants at different viewport heights
- Fixed height would break in smaller viewports

**Implementation:**
```javascript
// In JS, on expand:
const screenInner = document.querySelector('.screen-inner');
const statusBar = screenInner.querySelector('.status-bar');
const nowPlayingBar = screenInner.querySelector('.now-playing-bar');
const screenBrand = screenInner.querySelector('.screen-brand');

const totalHeight = screenInner.clientHeight;
const usedHeight = statusBar.offsetHeight + nowPlayingBar.offsetHeight + screenBrand.offsetHeight;
const panelHeight = totalHeight - usedHeight;
detailPanel.style.height = panelHeight + 'px';
```

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| `music-metadata` doesn't support some lyrics formats | Add `lyricsjs` as secondary parser, gracefully return empty lyrics |
| Panel content overflow on small screens | Use `overflow-y: auto` for lyrics area, cap cover image size |
| Click on cover triggers during drag/scroll | Use `click` event (not `mousedown`), prevent propagation |
| Panel blocks main content scrolling | Keep `screen-content` scrollable but panel overlay covers it |

## Migration Plan

1. **Phase 1 - Backend:**
   - Add `/api/songs/:id/lyrics` route
   - Add lyrics parsing service
   - Test with various audio formats

2. **Phase 2 - Frontend HTML/CSS:**
   - Add detail panel HTML to `gba-shell.html`
   - Add CSS for panel positioning and animation to `gba-shell.css`

3. **Phase 3 - Frontend JS:**
   - Add `_detailPanelExpanded` state to `GBAComponent`
   - Add click handler on mini player cover
   - Add `_showDetailPanel()` / `_hideDetailPanel()` methods
   - Add `_loadLyrics(songId)` method
   - Update `timeupdate` event to sync lyrics highlight if synchronized

4. **Rollback:** Remove panel HTML/CSS/JS, revert API changes. No data migration needed.

## Open Questions

1. **Should synchronized lyrics highlight the current line automatically?** (Nice-to-have, can be added later)
2. **What to show when no lyrics are available?** Placeholder text "暂无歌词" is acceptable for MVP
3. **Should the panel be dismissible by clicking outside (on the hidden main content)?** Probably not necessary since clicking cover again collapses it
