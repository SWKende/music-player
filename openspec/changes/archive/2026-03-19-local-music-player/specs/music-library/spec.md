## ADDED Requirements

### Requirement: View all songs
用户 SHALL 能够查看所有已扫描的歌曲列表。

#### Scenario: View song list
- **WHEN** 用户打开音乐库页面
- **THEN** 系统展示所有歌曲，显示歌名、歌手、专辑、时长

#### Scenario: Song list sorted
- **WHEN** 用户查看歌曲列表
- **THEN** 默认按歌名排序展示

### Requirement: Filter by artist
用户 SHALL 能够按歌手筛选歌曲。

#### Scenario: Filter artist list
- **WHEN** 用户进入歌手视图
- **THEN** 系统展示所有不重复的歌手列表及其歌曲数量

#### Scenario: View songs by artist
- **WHEN** 用户选择某个歌手
- **THEN** 系统展示该歌手的所有歌曲

### Requirement: Filter by album
用户 SHALL 能够按专辑筛选歌曲。

#### Scenario: Filter album list
- **WHEN** 用户进入专辑视图
- **THEN** 系统展示所有专辑列表，显示专辑名称、歌手、歌曲数量

#### Scenario: View songs by album
- **WHEN** 用户选择某个专辑
- **THEN** 系统展示该专辑的所有歌曲

### Requirement: Filter by folder
用户 SHALL 能够按文件夹筛选歌曲。

#### Scenario: Filter folder list
- **WHEN** 用户进入文件夹视图
- **THEN** 系统展示所有已添加的音乐文件夹及其子目录结构

#### Scenario: View songs by folder
- **WHEN** 用户选择某个文件夹
- **THEN** 系统展示该文件夹下的所有歌曲

### Requirement: Search songs
用户 SHALL 能够搜索歌曲。

#### Scenario: Search by keyword
- **WHEN** 用户在搜索框输入关键词
- **THEN** 系统实时筛选并展示歌名、歌手或专辑中包含该关键词的歌曲

#### Scenario: Search with no results
- **WHEN** 用户搜索的关键词无匹配结果
- **THEN** 系统显示"未找到匹配的歌曲"提示

#### Scenario: Clear search
- **WHEN** 用户清空搜索框
- **THEN** 系统恢复展示完整歌曲列表
