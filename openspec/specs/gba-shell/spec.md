## Purpose

GBA device shell UI rendering, interaction, and window management in standalone floating mode.

## Requirements

### Requirement: GBA shell displays as standalone floating device
The GBA shell component SHALL render as a standalone floating device without any background decoration visible around it.

#### Scenario: Only device visible
- **WHEN** the application window is displayed
- **THEN** only the GBA device shell is visible
- **AND** no background gradient, pattern, or decoration is rendered outside the shell
- **AND** areas outside the shell are transparent showing the desktop behind

### Requirement: Power off button available on device
The system SHALL provide a power off button on the GBA device shell that closes the application.

#### Scenario: Power off button visible
- **WHEN** the GBA shell renders
- **THEN** a power off button is visible near the power indicator light in the top bar area

#### Scenario: Power off closes application
- **WHEN** user clicks the power off button
- **THEN** the application window closes
- **AND** database connections are closed gracefully
- **AND** Express server is stopped
- **AND** the application process exits cleanly

### Requirement: Device shell area is draggable for window movement
The system SHALL allow the user to drag the GBA device shell to move the application window.

#### Scenario: Top bar is draggable
- **WHEN** user clicks and drags on the top brand area (NINTENDO text region) of the GBA shell
- **THEN** the application window moves with the mouse cursor

#### Scenario: Screen and controls are NOT draggable
- **WHEN** user clicks on the screen area, buttons, or controls
- **THEN** normal interaction occurs (no window drag)
