# B-roll Upscaler Reference

本文件是 Gate 3 后的可选 B-roll 高清化协议。高清化是独立后处理模块：原始 B-roll 生产与审批状态保留在 `broll-production.json`，本模块只维护 `broll-upscale.json` 和高清化资产。

## 输入契约

- `upscaleSkillPath`: 主 Agent 已解析的可用视频高清化 Skill 绝对入口路径
- `projectRoot`: 项目根目录绝对路径
- `storyboardPath`: 冻结的 `{projectRoot}/storyboard.json`
- `brollManifestPath`: `{projectRoot}/broll-production.json`
- `upscaleManifestPath`: `{projectRoot}/broll-upscale.json`
- `prepareUpscaledAssetScript`: `prepare-upscaled-broll-asset.js` 绝对路径
- `validateUpscaleScript`: `validate-broll-upscale.js` 绝对路径

所有路径由主 Agent 展开。不得猜测 Skill 或项目位置。

## 职责边界

Upscale SubAgent 负责：

- 完整读取并遵循 `upscaleSkillPath`
- 将全部已通过 Gate 3 的 B-roll 作为一个批次提交
- 维护 `broll-upscale.json` 的批次和逐场状态
- 将 Skill 返回的实际输出交给媒体准备脚本
- 记录失败原因并返回结构化结果

Upscale SubAgent 不负责：

- 修改 `groups.json`、`storyboard.json` 或 `broll-production.json`
- 覆盖原始 `clip.mp4` 或 `last-frame.png`
- 生成或修改 A-roll
- 在被调用高清化 Skill 的内置重试之外额外自动重试、自动回退原视频或启动最终注册
- 直接向用户发起 Gate

## Manifest 契约

```json
{
  "version": 1,
  "decision": "accepted",
  "status": "running",
  "upscaleSkill": {
    "name": "运行时发现的 Skill 名称",
    "entryPath": "/absolute/path/to/SKILL.md"
  },
  "scenes": {
    "scene_003": {
      "status": "pending",
      "renderVariant": "upscaled",
      "sourceVideo": "broll/scene_003/clip.mp4",
      "sourceFingerprint": null,
      "outputVideo": "broll/scene_003/clip-upscaled.mp4",
      "lastFrame": "broll/scene_003/last-frame-upscaled.png",
      "media": {
        "durationMs": null,
        "width": null,
        "height": null,
        "videoCodec": null,
        "audioCodec": null,
        "hasAudio": null
      },
      "error": null
    }
  }
}
```

合法决策：

- `accepted`: 用户要求高清化
- `skipped`: 用户明确跳过
- `unavailable`: 当前环境没有可用的高清视频 Skill

批次和逐场合法状态：

- `pending`
- `running`
- `completed`
- `failed`

`skipped / unavailable` 不需要场景记录，其批次状态使用 `completed`。Manifest 写入必须使用临时文件后原子替换，避免并行任务或中断留下不完整 JSON。

`accepted` 必须记录运行时选中的 `upscaleSkill.name` 与 `upscaleSkill.entryPath`。该记录是恢复依据；入口不可用时，Upscale SubAgent 只报告问题，不得自行选择其他实现。

## 输入前置条件

Upscale SubAgent 开始执行前必须确认：

1. 所有 Storyboard B-roll 在 `broll-production.json` 中均为 `video-approved`。
2. Manifest 已使用 `decision: accepted`，并记录选中的 Skill 名称和绝对入口路径。
3. 每个 B-roll 已有 `pending` 记录、固定资产路径和默认的 `renderVariant: upscaled`。
4. 批次状态已经是 `running`。

任一前置条件不满足时返回结构化失败，不得自行补造用户选择或修改原始 B-roll 状态。

## 批量高清化

1. 读取 Storyboard 中全部 `rollType === "b-roll"` 的场景，并按时间顺序排列。
2. 逐一确认原始路径为 `public/broll/scene_XXX/clip.mp4` 且 Gate 3 已批准。
3. 将所有原视频作为一个批次交给已选择的高清化 Skill；输入与输出参数严格遵循该 Skill，不重新实现其上传、排队、轮询、重试或下载逻辑。
4. 开始处理的场景更新为 `running`。
5. Skill 返回最终失败项时，将该场景更新为 `failed`，写入可观察的错误摘要；不得在该 Skill 的内置重试之外额外自动重试。
6. Skill 返回成功项时，执行：

```bash
node "{prepareUpscaledAssetScript}" \
  "{projectRoot}" \
  "{sceneId}" \
  "{actualUpscaledOutputPath}"
```

脚本会把实际输出原子复制到固定 `clip-upscaled.mp4`，对最终文件执行 `ffprobe`，计算当前原视频 SHA-256，并提取 `last-frame-upscaled.png`。把脚本返回的 `sourceFingerprint`、资产路径和 `media` 完整写入对应记录，再将场景更新为 `completed`。

## 完成与失败

- 所有场景 `completed`：批次改为 `completed`，执行 `validateUpscaleScript`，向主 Agent 返回成功结果。
- 任一场景 `failed`：等待其余已提交任务结束并完整记录结果，批次改为 `failed`，向主 Agent 返回逐场失败摘要。
- 不得因为部分成功而自行选择混合使用原始与高清化资产。

失败后停止并等待主 Agent 转交用户决定。收到明确指令后：逐场回退时将对应记录的 `renderVariant` 改为 `original`，全部放弃时将顶层 `decision` 改为 `skipped`；只有所有失败均已按用户决定处理，才能把批次状态改为 `completed`。不得仅凭文件是否存在推断。

## 源文件失效规则

高清化结果通过 `sourceFingerprint` 绑定到生成它的原始 `clip.mp4`。最终校验发现当前原视频 SHA-256 与记录不一致时，该结果失效并阻止注册。重新生成或覆盖原始 B-roll 后，必须重新高清化对应场景，或由用户明确选择原视频。

## 返回契约

成功：

```json
{
  "success": true,
  "phase": "upscale",
  "manifestPath": "/abs/project/broll-upscale.json",
  "sceneIds": ["scene_003", "scene_009"]
}
```

存在失败：

```json
{
  "success": false,
  "phase": "upscale",
  "manifestPath": "/abs/project/broll-upscale.json",
  "failures": [
    {"sceneId": "scene_009", "error": "可观察的失败原因"}
  ]
}
```
