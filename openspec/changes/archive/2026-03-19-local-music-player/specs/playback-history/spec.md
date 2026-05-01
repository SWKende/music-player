## ADDED Requirements

### Requirement: Record playback history
系统 SHALL 自动记录用户的歌曲播放历史。

#### Scenario: Record on play
- **WHEN** 用户播放一首歌曲
- **THEN** 系统将该播放记录（歌曲ID、播放时间）写入历史表

#### Scenario: Avoid duplicate consecutive records
- **WHEN** 用户连续重复播放同一首歌曲
- **THEN** 系统仅记录一条最近的播放记录，不产生重复条目

### Requirement: View playback history
用户 SHALL 能够查看播放历史列表。

#### Scenario: View history list
- **WHEN** 用户打开播放历史页面
- **THEN** 系统按时间倒序展示播放记录，包含歌曲信息和播放时间

#### Scenario: History shows song info
- **WHEN** 用户查看某条历史记录
- **THEN** 记录显示歌曲名称、歌手、播放时间

### Requirement: Play from history
用户 SHALL 能够从播放历史中直接播放歌曲。

#### Scenario: Play song from history
- **WHEN** 用户点击历史记录中的某首歌曲
- **THEN** 系统开始播放该歌曲

### Requirement: Clear playback history
用户 SHALL 能够清空播放历史。

#### Scenario: Clear all history
- **WHEN** 用户确认清空播放历史
- **THEN** 系统删除所有播放历史记录

### Requirement: History limit
系统 SHALL 限制播放历史记录数量。

#### Scenario: History exceeds limit
- **WHEN** 播放历史记录超过设定上限（默认 500 条）
- **THEN** 系统自动删除最旧的记录，保持总数在上限以内
