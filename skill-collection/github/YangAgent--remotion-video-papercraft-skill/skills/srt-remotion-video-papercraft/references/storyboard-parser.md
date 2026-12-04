# Storyboard Parser Reference

本文件是 `srt-remotion-video-papercraft` 工作流中的“分镜生成阶段”参考协议，由主 Agent 指派 SubAgent 读取并执行。

## 输入契约

- `skillRoot`: `srt-remotion-video-papercraft` skill 的绝对路径
- `projectRoot`: 项目根目录绝对路径
- `srtPath`: SRT 文件绝对路径

**强制要求**：

- 所有输入路径均由主 Agent 提供为绝对路径
- 不要猜测仓库根目录
- 不要使用旧 skill 路径
- 不要在工具调用中使用相对路径

## 输出

1. `{projectRoot}/groups.json`
2. `{projectRoot}/storyboard.json`
3. 返回：

```json
{
  "storyboardPath": "/path/to/storyboard.json",
  "sceneCount": 17
}
```

## 工作流程

### 步骤 1: 读取并分析 SRT 文件

使用 Read 工具读取 `srtPath`，记录字幕总条数，并关注每条字幕的开始时间与结束时间。

### 步骤 2: 语义分组并决策 A-roll / B-roll

根据以下原则将连续字幕分组为场景：

1. 语义完整性
2. 主题一致性
3. 时长控制：普通 A-roll 优先控制在 12-18 秒，B-roll 必须控制在 4-8 秒
4. 自然停顿
5. 节奏清晰，避免一个场景塞入多个独立拍点

时长规则：

- 分组时必须结合字幕时间，不要只看文本条数
- 普通 A-roll 单场景目标时长：`12-18 秒`
- 当累计时长接近 `15-18 秒` 时，应主动寻找可分割边界
- 如果一个分组已经超过 `18 秒`，且存在合理切分点，应优先拆分
- 只有在语义上确实是同一个连续表达、拆开会明显破坏理解时，才允许超过 `18 秒`
- 超过 `18 秒` 的分组应尽量控制在 `20-22 秒` 内
- 避免生成超过 `25 秒` 的场景；若接近该长度，必须重新检查分组是否过粗

切分时优先寻找这些边界：

- 明显停顿
- 语义转折
- 从结论切到解释
- 从解释切到举例
- 从举例切到总结
- 同一主题下出现新的视觉关系或新的信息层级

时长判断优先级：

- 先保证语义完整
- 在不破坏理解的前提下优先满足时长控制
- 字幕条数不作为主要判断依据

强分组信号：

- 转折词
- 总结词
- 引入词
- 话题明显切换
- 从例子切到定义、从定义切到解释、从解释切到反转、从反转切到总结
- 在 `15-18 秒` 附近出现自然停顿或信息层级切换

弱分组信号：

- 连续列举项
- 同一句话被拆成多条字幕
- 问答对
- 同一视觉动作下的补充说明
- 仅仅因为字幕条数较多，但累计时长仍然较短

A/B 类型判断：

**B-roll 候选**：叙事、故事、情绪、场景代入；具体物体、人物行为、自然现象或空间环境；一个清晰视觉隐喻即可表达的观点；单一因果、单一转变或前后状态。重点是感受、想象和记忆，不要求观众精确读取结构。

**A-roll 优先**：多步骤流程、教程、方法清单；比较、分类、矩阵、层级或复杂因果；数字、参数、定义、术语和精确逻辑；多个标签持续可见；代码、UI、提示词结构或技术架构。

开场加权规则：

- 若首个场景（通常 scene_001）的字幕以场景叙事、悬念提问或具体画面描述开场，且本身已满足 B-roll 候选条件，优先判为 B-roll，作为冷开场钩子
- 若开场字幕是先抛结论、定义或观点（需要视觉锚定），仍判 A-roll，不因开场位置改用 B-roll
- 开场位置只作为打破平局的权重，不改变 B-roll 候选资格的判断；开场 B-roll 同样必须满足 4-8 秒硬限制，不足 4 秒时与后续字幕合并或改为 A-roll

选择 B-roll 时：

- 从第一条字幕开始到最后一条字幕结束必须为 4-8 秒
- 超过 8 秒时必须在相邻字幕边界重新切分，禁止在单条字幕中间切割
- 可以拆成两个具有独立视觉动作的 B-roll；若只是同一动作被台词拖长，应把剩余部分改为 A-roll
- 默认避免连续 B-roll，但确有两个独立视觉动作时允许连续

全片 B-roll 内容时长以约 15% 为建议目标，只用于方案选择和 Gate 展示：不设上限或下限，不为凑比例强塞 B-roll，不因比例偏差回滚。

为每个分组生成：

- `sceneId`
- `fromIndex`
- `toIndex`
- `semanticTags`
- `visualHint`
- `rollType`: `a-roll` 或 `b-roll`
- `rollReason`: 一句说明为什么当前表达方式更合适；两种类型都必须填写

`visualHint` 必须同时说明布局方向和展开方式，例如“左右对比展开”“先主视觉出现，再补充关系线”。

### 步骤 3: 写入 groups.json

写入 `{projectRoot}/groups.json`，结构如下：

```json
{
  "groups": [
    {
      "sceneId": "scene_001",
      "fromIndex": 1,
      "toIndex": 3,
      "rollType": "a-roll",
      "rollReason": "包含多个需要同时保持可见的结构关系，适合 A-roll 图解",
      "semanticTags": ["开场", "介绍"],
      "visualHint": "大标题居中，逐段揭示主题图标"
    }
  ]
}
```

### 步骤 4: 验证分组连续性

必须验证：

1. 第一组 `fromIndex === 1`
2. 每组 `fromIndex === 上一组.toIndex + 1`
3. 最后一组 `toIndex === SRT 总条数`
4. `sceneId` 连续递增：`scene_001`, `scene_002`, ...
5. 每个分组都检查累计时长；若明显超过 `18 秒`，必须确认是否真的无法合理拆分
6. 若存在超过 `25 秒` 的分组，必须优先回看该分组是否合并过粗
7. 所有 B-roll 分组的实际字幕时间跨度必须为 4-8 秒
8. 每组都必须填写合法 `rollType` 和非空 `rollReason`

如失败，修正 `groups.json` 后重新验证。

### 步骤 5: 运行脚本生成 storyboard.json

执行：

```bash
node "{skillRoot}/scripts/generate-storyboard.js" \
  "{srtPath}" \
  "{projectRoot}/groups.json" \
  "{projectRoot}/storyboard.json"
```

脚本负责：

1. 解析 SRT 时间信息
2. 校验 `groups.json`
3. 计算 `startTime`、`duration`
4. 计算 `segments[].relativeStart`、`segments[].relativeDuration`
5. 生成 `storyboard.json`

### 步骤 6: 校验 A/B 分镜

执行：

```bash
node "{skillRoot}/scripts/validate-roll-plan.js" \
  "{projectRoot}/storyboard.json"
```

校验失败时必须修改 `groups.json`、重新运行 `generate-storyboard.js`，再重新校验。B-roll 小于 4 秒或超过 8 秒时必须打回重新划分。校验输出的 B-roll 占比仅供 Gate 展示，不是通过条件。

## 完成后返回

完成后必须向主 Agent 返回结构化结果，不要只回复“已完成”。

成功时返回：

```json
{
  "success": true,
  "storyboardPath": "{projectRoot}/storyboard.json",
  "groupsPath": "{projectRoot}/groups.json",
  "sceneCount": 17,
  "brollSceneIds": ["scene_003", "scene_008"],
  "brollRatio": 0.147
}
```

失败时返回：

```json
{
  "success": false,
  "error": "失败原因"
}
```

## 执行清单

- [ ] 确认 `skillRoot`、`projectRoot`、`srtPath` 都是绝对路径
- [ ] 读取 SRT 并记录总条数
- [ ] 结合字幕时间评估每个分组的累计时长
- [ ] 语义分组
- [ ] 为所有场景填写 rollType、rollReason 和 visualHint
- [ ] 确认所有 B-roll 内容时长为 4-8 秒
- [ ] 生成 `groups.json`
- [ ] 验证连续性
- [ ] 检查是否存在明显超过 18 秒且可拆分的场景
- [ ] 执行 `generate-storyboard.js`
- [ ] 执行 `validate-roll-plan.js`
- [ ] 返回结构化结果
