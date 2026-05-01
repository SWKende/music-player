## Purpose

SQLite concurrency and performance tuning for the GBA Music Player.

## Requirements

### Requirement: SQLite WAL journal mode
The system SHALL enable Write-Ahead Logging (WAL) mode for the SQLite database.

#### Scenario: WAL mode enabled
- **WHEN** the database is opened
- **THEN** `PRAGMA journal_mode=WAL` is executed
- **AND** writes do not block reads
- **AND** reads do not block writes

### Requirement: Busy timeout for lock contention
The system SHALL configure SQLite to wait for lock release instead of immediately failing on contention.

#### Scenario: Lock wait
- **WHEN** a database operation encounters a locked resource
- **THEN** SQLite waits up to 5 seconds for the lock to be released

### Requirement: PRAGMA settings applied on database open
The system SHALL apply SQLite PRAGMA settings when the database connection is opened.

#### Scenario: Pragmas executed
- **WHEN** the database is opened via better-sqlite3
- **THEN** the following PRAGMAs are executed:
  - `journal_mode=WAL`
  - `busy_timeout=5000`
  - `synchronous=NORMAL`
  - `cache_size=-64000` (64MB)
  - `mmap_size=268435456` (256MB)

### Requirement: Database connection is singleton
The system SHALL maintain a single database connection instance for the application lifetime.

#### Scenario: Single connection
- **WHEN** any module needs database access
- **THEN** it imports the database instance from `db.js`
- **AND** only one better-sqlite3 Database instance exists
