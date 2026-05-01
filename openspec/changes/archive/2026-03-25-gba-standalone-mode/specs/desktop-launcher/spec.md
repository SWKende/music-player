## MODIFIED Requirements

### Requirement: Application starts as desktop window
The system SHALL launch as a native desktop window when the user double-clicks the application, without requiring a terminal or browser.

#### Scenario: Normal startup
- **WHEN** user double-clicks the application executable
- **THEN** a native window opens displaying the GBA Music Player UI
- **AND** Express backend starts automatically serving API and static files

#### Scenario: Window configuration
- **WHEN** the application window opens
- **THEN** window has minimum size of 380x520 pixels
- **AND** default size is 400x720 pixels
- **AND** window has no native title bar or frame (frameless)
- **AND** window background is transparent
- **AND** window title is "GBA 音乐播放器"
