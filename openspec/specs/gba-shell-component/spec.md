## Purpose

TBD

## Requirements

### Requirement: GBA Shell Component Mount API

The system SHALL provide a `GBAComponent.mount(container, options)` function that mounts the GBA shell into a given DOM container element without depending on any parent page styles.

#### Scenario: Mount to empty container
- **WHEN** `GBAComponent.mount(document.getElementById('host'))` is called on an empty div
- **THEN** the GBA shell renders inside that div with correct layout and all views functional

#### Scenario: Mount with custom title option
- **WHEN** `GBAComponent.mount(container, { title: 'Custom Title' })` is called
- **THEN** the status bar displays "Custom Title"

#### Scenario: Mount with custom apiBase option
- **WHEN** `GBAComponent.mount(container, { apiBase: '/custom-api' })` is called
- **THEN** all API calls use '/custom-api' as the base URL instead of ''

### Requirement: GBA Shell Component Init API

The system SHALL provide a `GBAComponent.init()` function that loads initial data (songs, favorites) after mounting.

#### Scenario: Init loads songs and favorites
- **WHEN** `GBAComponent.init()` is called after mount
- **THEN** song list is populated and favorites count is shown

### Requirement: CSS Self-Containment

The GBA shell component CSS SHALL NOT depend on any parent page body styles, including flex centering or background decorations.

#### Scenario: Component CSS is isolated
- **WHEN** the component is mounted in a page with no body styles
- **THEN** the GBA shell renders with correct purple gradient body and green screen appearance

### Requirement: Font Loading Dependency

The GBA shell component SHALL rely on the parent page to load Google Fonts ('Press Start 2P' and 'VT323'), or include an @import in gba-shell.css to ensure fonts are available.

#### Scenario: Fonts loaded by parent page
- **WHEN** the component is mounted in a page that already loads the Google Fonts
- **THEN** the GBA shell renders with correct pixel fonts

#### Scenario: Fonts loaded by component CSS
- **WHEN** the component's gba-shell.css includes @import for Google Fonts
- **THEN** fonts are loaded regardless of parent page font state

### Requirement: Component Files Structure

The system SHALL provide the GBA shell component as three separate files: HTML template, CSS styles, and JavaScript module.

#### Scenario: All component files exist
- **WHEN** the component is requested
- **THEN** `gba-shell.html`, `gba-shell.css`, and `gba-shell.js` are all served correctly

### Requirement: GBA Shell Component Destroy API

The system SHALL provide a `GBAComponent.destroy()` function that removes the mounted GBA shell from the DOM and cleans up event listeners.

#### Scenario: Destroy removes GBA shell and stops audio
- **WHEN** `GBAComponent.destroy()` is called after mount
- **THEN** the GBA shell element is removed from the container, event listeners are detached, and any playing audio is stopped

### Requirement: Original App Visual Unchanged

The original music player app SHALL maintain identical visual appearance and all functionality after refactoring to use the component.

#### Scenario: Original app looks unchanged
- **WHEN** the refactored app is loaded
- **THEN** the space background, centered GBA shell, and all views display exactly as before
