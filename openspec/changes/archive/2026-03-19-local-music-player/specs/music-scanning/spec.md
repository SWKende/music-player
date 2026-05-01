## ADDED Requirements

### Requirement: Add music folder
用户 SHALL 能够添加一个本地文件夹路径作为音乐源。

#### Scenario: Add valid folder
- **WHEN** 用户输入一个有效的本地文件夹路径并确认
- **THEN** 系统将该路径添加到音乐源列表并开始扫描

#### Scenario: Add duplicate folder
- **WHEN** 用户输入一个已被添加过的文件夹路径
- **THEN** 系统提示该文件夹已存在，不重复添加

#### Scenario: Add invalid folder
- **WHEN** 用户输入一个不存在的路径
- **THEN** 系统提示路径无效，拒绝添加

### Requirement: Scan music files
系统 SHALL 扫描指定文件夹，递归查找所有 MP3、FLAC、WAV 文件并解析元数据。

#### Scenario: Scan folder with supported files
- **WHEN** 对一个包含 MP3/FLAC/WAV 文件的文件夹执行扫描
- **THEN** 系统找到所有支持格式的文件，解析元数据（歌名、歌手、专辑、时长、封面），并存入数据库

#### Scenario: Scan folder with unsupported files
- **WHEN** 对一个包含非音频文件（如 .txt、.jpg）的文件夹执行扫描
- **THEN** 系统跳过不支持的文件格式，不影响已扫描结果

#### Scenario: File missing metadata
- **WHEN** 某个音频文件缺少元数据标签（如无歌名、无歌手）
- **THEN** 系统使用文件名作为歌名，将歌手和专辑留空

### Requirement: Remove music folder
用户 SHALL 能够从音乐源列表中移除一个文件夹。

#### Scenario: Remove folder
- **WHEN** 用户选择移除一个已添加的文件夹
- **THEN** 系统从音乐源列表中删除该文件夹，并清理该文件夹下所有已扫描的歌曲记录

### Requirement: Rescan music folder
用户 SHALL 能够对已添加的文件夹执行重新扫描。

#### Scenario: Rescan detects new files
- **WHEN** 用户对文件夹执行重新扫描，且文件夹中新增了音乐文件
- **THEN** 系统将新发现的文件添加到数据库

#### Scenario: Rescan detects removed files
- **WHEN** 用户对文件夹执行重新扫描，且文件夹中某些音乐文件已被删除
- **THEN** 系统将已不存在的文件从数据库中标记为不可用（保留歌单引用）
