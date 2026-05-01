## ADDED Requirements

### Requirement: Play a song
用户 SHALL 能够点击歌曲开始播放。

#### Scenario: Play song from list
- **WHEN** 用户在歌曲列表中点击某首歌曲
- **THEN** 系统开始播放该歌曲，播放器控件显示当前歌曲信息（歌名、歌手、封面）

### Requirement: Playback controls
用户 SHALL 能够控制播放状态。

#### Scenario: Pause playback
- **WHEN** 用户点击暂停按钮
- **THEN** 音乐暂停播放，按钮切换为播放图标

#### Scenario: Resume playback
- **WHEN** 用户在暂停状态下点击播放按钮
- **THEN** 音乐从暂停位置继续播放

#### Scenario: Play next song
- **WHEN** 用户点击下一首按钮
- **THEN** 系统播放播放列表中的下一首歌曲

#### Scenario: Play previous song
- **WHEN** 用户点击上一首按钮
- **THEN** 系统播放播放列表中的上一首歌曲

#### Scenario: Auto play next
- **WHEN** 当前歌曲播放完毕
- **THEN** 系统自动播放下一首歌曲

### Requirement: Seek playback position
用户 SHALL 能够拖动进度条跳转播放位置。

#### Scenario: Drag progress bar
- **WHEN** 用户拖动进度条到指定位置
- **THEN** 音乐从新位置继续播放

### Requirement: Volume control
用户 SHALL 能够调节音量。

#### Scenario: Adjust volume
- **WHEN** 用户拖动音量滑块
- **THEN** 播放音量实时调整到对应值

#### Scenario: Mute toggle
- **WHEN** 用户点击静音按钮
- **THEN** 音乐静音，再次点击恢复音量

### Requirement: Play mode
用户 SHALL 能够切换播放模式。

#### Scenario: Loop all
- **WHEN** 用户选择列表循环模式
- **THEN** 播放完最后一首后回到第一首继续播放

#### Scenario: Single loop
- **WHEN** 用户选择单曲循环模式
- **THEN** 当前歌曲播放完毕后重复播放该歌曲

#### Scenario: Shuffle
- **WHEN** 用户选择随机播放模式
- **THEN** 系统随机选择下一首歌曲播放
