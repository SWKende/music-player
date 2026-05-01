## ADDED Requirements

### Requirement: Favorite song (我喜欢)
用户 SHALL 能够将歌曲标记为"我喜欢"。

#### Scenario: Add to favorites
- **WHEN** 用户点击歌曲的收藏按钮
- **THEN** 该歌曲添加到"我喜欢"列表，收藏按钮变为已收藏状态

#### Scenario: Remove from favorites
- **WHEN** 用户点击已收藏歌曲的收藏按钮
- **THEN** 该歌曲从"我喜欢"列表中移除，收藏按钮恢复为未收藏状态

### Requirement: Create playlist
用户 SHALL 能够创建自定义歌单。

#### Scenario: Create playlist with name
- **WHEN** 用户输入歌单名称并确认创建
- **THEN** 系统创建新的空歌单并显示在歌单列表中

#### Scenario: Create playlist with duplicate name
- **WHEN** 用户输入一个已存在的歌单名称
- **THEN** 系统提示歌单名称重复，要求修改

#### Scenario: Create playlist with empty name
- **WHEN** 用户提交空歌单名称
- **THEN** 系统提示歌单名称不能为空

### Requirement: Add song to playlist
用户 SHALL 能够将歌曲添加到自定义歌单。

#### Scenario: Add to playlist
- **WHEN** 用户选择将歌曲添加到某个歌单
- **THEN** 该歌曲出现在对应歌单的歌曲列表中

#### Scenario: Add duplicate to playlist
- **WHEN** 用户将已在歌单中的歌曲再次添加到该歌单
- **THEN** 系统提示该歌曲已在歌单中，不重复添加

### Requirement: Remove song from playlist
用户 SHALL 能够从歌单中移除歌曲。

#### Scenario: Remove from playlist
- **WHEN** 用户在歌单详情中选择移除某首歌曲
- **THEN** 该歌曲从歌单中移除，不影响音乐库中的歌曲

### Requirement: Delete playlist
用户 SHALL 能够删除自定义歌单。

#### Scenario: Delete playlist
- **WHEN** 用户确认删除某个歌单
- **THEN** 系统删除该歌单及歌单与歌曲的关联关系，不影响音乐库中的歌曲

### Requirement: Rename playlist
用户 SHALL 能够修改歌单名称。

#### Scenario: Rename playlist
- **WHEN** 用户输入新的歌单名称并确认
- **THEN** 歌单名称更新为新名称

### Requirement: Play playlist
用户 SHALL 能够播放整个歌单。

#### Scenario: Play all songs in playlist
- **WHEN** 用户点击歌单的"播放全部"按钮
- **THEN** 系统将歌单内所有歌曲加入播放队列并开始播放第一首
