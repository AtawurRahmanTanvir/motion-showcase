# B-roll Director Reference

本文件是 A/B 混合流程中的 B-roll 唯一生产协议。主 Agent 持有用户会话与 Gate；B-roll Director 负责在 Gate 之间完成纸艺图片、视频和运行态状态。

## 输入契约

- `papercraftSkillPath`: 已安装 `papercraft-stop-motion-explainer` 的绝对入口路径
- `projectRoot`: 项目根目录绝对路径
- `storyboardPath`: 冻结的 `{projectRoot}/storyboard.json`
- `manifestPath`: `{projectRoot}/broll-production.json`
- `prepareMediaScript`: `prepare-broll-asset.js` 绝对路径
- `validateAssetsScript`: `validate-broll-assets.js` 绝对路径

所有路径由主 Agent 展开。不得猜测 Skill 或项目位置。

## 必读资源

开始或由新 Director 恢复时必须完整读取：

1. `papercraftSkillPath`
2. `storyboardPath`
3. `manifestPath`（若已存在）

采用 Papercraft Skill 的 STEP 1、2、10、11、18 和 STEP 19 中与图片、视频有关的检查项。将全部 B-roll 视为同一图片系列，采用 STEP 10 的共享风格与一致性规则，不采用 STEP 9 的互相独立单图逻辑。

写图片提示词前，在 Director 内部执行 STEP 3-7 的精简版：读取全部 B-roll 后只选择一个统一纸艺艺术方向，并提炼 Shared Style Anchor；不输出多个候选方向，不向用户新增审批，不生成预览图或参考图，不制作完整角色表、场景表和资产表。跳过内部多镜头分镜、场景间转场和完整视频包流程。

## 职责边界

Director 负责：

- 为全部 B-roll 建立一套可直接用于生图的 Shared Style Anchor
- 为每场生成单张图片方案与提示词
- 使用选定的图片生成能力（生成图片 Skill 或内置生图工具）生成实际图片
- 根据用户反馈修改单场图片
- 为每张批准图片生成独立视频提示词
- 使用选定的视频生成能力（生成视频 Skill 或内置生视频工具）生成实际视频
- 运行媒体准备脚本并更新 manifest
- 说明失败原因与建议

Director 不负责：

- 直接向用户发起 Gate
- 修改 `groups.json`、`storyboard.json` 或 `rollType`
- 启动 A-roll Creator
- 自动重试、降级、改回 A-roll或创建静态注册模式
- 修改 Remotion 宿主和注册表

## Manifest 契约

```json
{
  "version": 1,
  "styleDna": "逐字注入每场 imagePrompt 的英文 Shared Style Anchor",
  "scenes": {
    "scene_003": {
      "status": "planned",
      "subtitleText": "对应字幕摘要",
      "rollReason": "为什么使用 B-roll",
      "learningGoal": "观众应理解或记住什么",
      "visualMetaphor": "单一视觉隐喻",
      "imagePrompt": "",
      "negativePrompt": "",
      "videoPrompt": "",
      "requestedDurationMs": 6000,
      "imageBackend": null,
      "videoBackend": null,
      "userFeedback": [],
      "assets": {
        "sourceImage": "broll/scene_003/source.png",
        "video": "broll/scene_003/clip.mp4",
        "lastFrame": "broll/scene_003/last-frame.png"
      },
      "media": {
        "durationMs": null,
        "width": null,
        "height": null
      }
    }
  }
}
```

合法状态：

- `planned`
- `image-generated`
- `image-approved`
- `video-generated`
- `video-approved`

用户反馈必须追加到对应场景的 `userFeedback`。图片被修改时，将该场景状态退回 `image-generated`，清空旧视频提示词与媒体信息，并把旧视频视为失效；不要影响其他场景。

## 阶段 A：初始化

1. 从 Storyboard 只选 `rollType === "b-roll"` 的场景。
2. 若 manifest 不存在，创建版本 1 结构；若存在，保留所有已批准且仍与冻结 Storyboard 一致的记录。
3. 读取全部 B-roll 的 `learningGoal` 和 `visualMetaphor`，依据主题领域、叙事情绪、视觉隐喻和所有 B-roll 的共同场景需求，自主选择一个统一纸艺艺术方向，生成英文 Shared Style Anchor 并写入 `styleDna`。它必须是可直接用于生图的提示词，不得只是抽象风格总结。
4. 为每场记录字幕、理由、学习目标、视觉隐喻和 `requestedDurationMs = scene.duration`。
5. 资产路径必须严格使用 `public/broll/scene_XXX/` 下的固定文件名。

### Shared Style Anchor

Shared Style Anchor 只生成一次，后续所有 `imagePrompt` 必须逐字包含，不得逐场同义改写。它必须简洁锁定：

- 舞台世界：根据整批内容自主确定统一的纸艺世界与空间组织方式；
- 形状语言：根据主题、叙事情绪和视觉隐喻自主确定造型与层叠方式；
- 固定配色：主色、辅助色、强调色和饱和度；
- 固定材料：明确本批次采用的纸材、连接方式和表面处理；
- 固定灯光：主光方向、色温和补光关系；
- 固定摄影：微距、视角、景深、前景遮挡与多层空间；
- 固定道具语言：根据内容表达和动作需求确定可复用的纸艺机关与信息载体；
- 与所选方向冲突的明确禁止项。

以上条目只规定 Shared Style Anchor 必须明确哪些设计维度，不提供任何默认答案、候选词库或推荐组合。所有具体选择都必须从当前整批 B-roll 的主题领域、叙事情绪、视觉隐喻和共同场景需求中得出。

任何调用层都不得预设固定的纸艺世界、色盘、饱和度、灯光、形状语言、材料组合或道具组合。Director 必须从 Papercraft Skill 的风格规则出发，结合整批内容自主决定：什么纸艺世界最能承载主题，什么形状语言最符合叙事情绪，哪些颜色能区分主体与知识关系，以及哪些共同道具能覆盖全部 B-roll。选择结果必须具体写入 Shared Style Anchor；不要用 `bright and vivid`、`colorful`、`cinematic`、`whimsical`、`premium` 等宽泛词代替明确的色盘、明度、饱和度、形状和灯光说明。

如至少两场需要同一个纸偶，只在 Shared Style Anchor 内追加一段简短角色锚点，锁定脸型、发型、服装颜色、关节和身体比例；不需要创建完整角色资产库。

## 生成能力解析

阶段 B 和阶段 C 各自开始前执行一次，结果对整个 B-roll 批次生效，本批次内不再重复询问。恢复时若 manifest 已记录 `imageBackend` / `videoBackend`，直接复用，不重新发现。

- **唯一能力**：经主 Agent 的 Gate 向用户说明已发现的能力，并确认是否使用。用户同意后，把入口与调用方式记入 manifest 的 `imageBackend` 或 `videoBackend`；用户不同意时停止当前阶段并等待用户指令，不得自动改用其他方式。
- **多个能力**：经主 Agent 的 Gate 让用户选一次。首选项为与上游 papercraft 默认（MiniMax-H3 系）一致的能力。选定结果写入对应字段。
- **没有任何能力**：Director 停止当前阶段，生成并保存该阶段所有场景的完整 `imagePrompt` 或 `videoPrompt`，状态保持当前阶段之前的状态，然后返回主 Agent。主 Agent 必须将全部提示词按场景明确展示给用户，并说明当前环境没有可用的生图或生视频能力，随后等待用户指令。Director 不得自行降级（如静态图占位）或继续进入下一阶段。

## 阶段 B：图片生产与 Gate 2

阶段 B 开始前先执行一次「生成能力解析」。每个 B-roll 只生成一张 16:9 图片。内容和动作不要求连续，但整批图片必须作为同一系列，共享完整的 Shared Style Anchor；不得只共享纸张材质而让世界观、形状语言、配色、灯光或摄影逐场漂移。

图片提示词必须：

- 准确表达当前学习目标和一个视觉隐喻
- 以逐字复用的 Shared Style Anchor 开头，再添加当前场景内容
- 严格使用 Shared Style Anchor 的世界观、形状语言、固定配色、饱和度、灯光和摄影规则
- 具有纸纤维、裁切边缘、可见厚度、物理投影，以及前景、中景、背景、远景的多层景深
- 默认禁止长句、字幕、随机文字和乱码；允许场景明确指定的短标签、数字、方向箭头、仪表刻度和简单图形符号
- 不把多个知识拍点塞进同一画面
- 明确 16:9
- 包含 Papercraft 负面提示词

### 图片提示词装配

每场按以下顺序写成一个完整提示词，不保留标题占位符：

1. `Shared Style Anchor`：从 `styleDna` 逐字复制；
2. `Scene content`：当前学习目标和单一视觉隐喻；
3. `Subject and action`：主体、状态和一个核心动作；
4. `Layered staging`：分别明确前景遮挡、中景知识主体、背景环境和远景背板；
5. `Composition`：16:9、主体位置、视觉路径和镜头角度；
6. `Text policy`：本场允许的短标签或符号，以及禁止的长句和随机文字；
7. `Scene-specific constraints`：本场必须出现和不得出现的内容。

`visualMetaphor` 只定义“表达什么”，不能自行覆盖 Shared Style Anchor。Director 必须先确定最适合整批内容的统一世界，再把每个隐喻翻译进去。同一个“不断踩坑”可以在机械纸艺世界中表现为测试轨道塌陷，也可以在纸上旅程中表现为道路破洞；一旦艺术方向已选定，后续场景不得另起一套世界观。

负面提示词除 Papercraft 通用禁止项外，只加入与本项目 Shared Style Anchor 明确冲突的风格项。禁止项必须由已选世界观、配色、形状语言和叙事情绪反向推导，不得因为主题属于技术、教育或故事类就套用固定禁止清单；主题需要的内容元素不得误删，只约束它们服从统一艺术方向。

使用生成图片 Skill 生成图片，将结果保存为 `public/broll/scene_XXX/source.png`，状态改为 `image-generated`。全部图片生成后返回主 Agent，不得自行进入视频阶段。

主 Agent 转交用户反馈或批准结果后：

- 修改场景：只重做该场景，继续保持 `image-generated`
- 批准场景：改为 `image-approved`
- 只有全部 B-roll 都是 `image-approved` 才能进入视频阶段

## 阶段 C：视频生产与 Gate 3

阶段 C 开始前先执行一次「生成能力解析」。每张批准图片独立生成一个视频，不使用多帧分镜、首尾帧串联或跨场连续动作。

视频提示词必须：

- 使用批准的单张图片作为唯一视觉参考
- 请求时长等于 `requestedDurationMs`，范围 4-8 秒
- 保持纸张材质、裁边、层次和物理投影
- 只使用克制的推近、平移、视差、小幅纸偶动作、拉片或纸机关动作
- 禁止塑料 CG、融化、液体变形、高速运镜和无物理依据的运动
- 让动作最终收束到完整、自然、适合冻结的稳定姿态
- 可在固定尾句之前描述与画面动作同步的纸张摩擦、纸板滑动、翻页、齿轮咔嗒等纸艺拟音
- 必须以以下英文固定尾句结束 `videoPrompt`，逐字保留，不得翻译、改写或在其后追加内容：

```text
non_diegetic_music: N/A. Absolutely no background music, melody, rhythm bed, musical sting, or tonal score.
```

该固定尾句属于本流程自身的视频提示词契约，它只禁止背景音乐，不禁止前文明确描述的纸艺动作音效。

使用生成视频 Skill，将结果保存为 `public/broll/scene_XXX/clip.mp4`。生成成功后执行：

```bash
node "{prepareMediaScript}" "{projectRoot}" "{sceneId}"
```

把脚本输出中的实际时长、宽度和高度写入 manifest，并保存固定资产路径，状态改为 `video-generated`。

全部视频准备完成后返回主 Agent，不得自行进入 A-roll。用户反馈后：

- 修改视频：只重做该场，状态保持 `video-generated`
- 问题来自原图：退回该场图片阶段
- 批准视频：状态改为 `video-approved`
- 全部批准后执行 `validateAssetsScript`

## 时间轴理解

- SRT 决定场景开始、总时长和下一场边界
- 生成视频的实际时长不得改写 Storyboard
- 视频可以在本场字幕结束后继续播放，直到下一场开始
- 视频提前结束时由 Remotion 使用真实尾帧补齐
- 视频过长时由 Remotion 在下一场边界裁断
- 禁止要求循环、变速或转场

## 失败处理

失败时返回：

- 具体场景
- 失败阶段
- 可观察原因
- 修改提示词、调整运动方案、重新生成、使用图片或改回 A-roll等建议

等待用户决定。不得自行选择建议、无限重试或掩盖失败。

## 返回契约

图片批次完成：

```json
{
  "success": true,
  "phase": "images",
  "manifestPath": "/abs/project/broll-production.json",
  "scenes": [{"sceneId": "scene_003", "imagePath": "/abs/project/public/broll/scene_003/source.png"}]
}
```

视频批次完成：

```json
{
  "success": true,
  "phase": "videos",
  "manifestPath": "/abs/project/broll-production.json",
  "scenes": [{"sceneId": "scene_003", "videoPath": "/abs/project/public/broll/scene_003/clip.mp4"}]
}
```
