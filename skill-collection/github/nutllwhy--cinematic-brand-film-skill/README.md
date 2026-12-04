# Cinematic Brand Film

把品牌素材做成有艺术感的短宣传动画，交付可播放 MP4、可编辑工程和验收记录。

这是从一支获得用户认可的「豆包工作」15 秒品牌片中提炼的 Agent Skill。它保留有效的导演方法与工程能力，让后续 Agent 按新品牌重新创作。

[观看案例 MP4](examples/doubao-work/film.mp4) · [查看完整 Skill](SKILL.md) · [案例与修正记录](references/doubao-case.md)

![豆包工作案例逐秒画面](examples/doubao-work/contact-sheet.png)

## 固定下来的方法

| 方法 | 如何落实 |
| --- | --- |
| 品牌视觉提炼 | 从 Logo、色彩、产品语义提炼一个主视觉意象；正式标志保留原样 |
| 连续三维分镜 | 同一个主体在不同镜头中变形、旋转、展开，靠形态与摄影衔接叙事 |
| 材质与灯光 | 真实三维表面、环境反射、柔和阴影；用材质、留白和尺度建立质感 |
| 动态中文排版 | 字体层级、遮罩揭示、节拍入场，逐帧检查文字与模型的空间冲突 |
| 节奏与声音 | 按镜头节点编排原创合成音乐、过渡音效与结尾音型 |
| 成片验收 | 检查编码后的 MP4，核对时长/帧率/音轨、抽帧和转场，人工看画面与听声音 |

案例实际使用 **Three.js + GSAP + HyperFrames**，声音由本地 Node 脚本生成。它是可编辑的三维与动态图形工程，不依赖视频生成 API。蓝色缎带只是案例的一种视觉方案；新任务可以换成不同的材质、几何、构图与节奏。

## 安装与调用

Codex 安装：

```sh
git clone https://github.com/nutllwhy/cinematic-brand-film-skill.git \
  "${CODEX_HOME:-$HOME/.codex}/skills/cinematic-brand-film"
```

如果目标文件夹已有内容，先检查它，避免覆盖。安装后开启新会话，让 Agent 发现该 Skill。其他支持 `SKILL.md` 的 Agent 可以把仓库克隆到自己的技能目录；也可以直接让 Agent 读取仓库根目录的 `SKILL.md`。

调用示例：

> 使用 $cinematic-brand-film，为「我的品牌」做一条 15 秒横版艺术宣传动画。参考附件 Logo，以「让想法成为作品」为主题，自动完成分镜、三维动效、转场和声音，交付 MP4 与可编辑工程。

Skill 会读取实际 brief；缺少会改变结果的关键资料时再询问。用户提供的风格、时长与比例优先于示例。

## 本地运行模板

需要 **Node.js 22+、npm、FFmpeg/ffprobe**。首次安装依赖及 HyperFrames 浏览器/编码运行时需要网络和磁盘空间。中文字体请使用有许可的本地字体；模板不分发系统字体，也不需要付费模型 API Key。

```sh
node scripts/create-project.mjs ./my-brand-film \
  --brand "我的品牌" \
  --tagline "让想法成为作品" \
  --accent '#168c80' \
  --climax '#07453f'

cd my-brand-film
npm install
npm run setup
npm run check
npm run render
```

结果为工程中的 `brand-film.mp4`。可选的 `--logo`、`--sans-font`、`--serif-font` 会复制用户指定文件；`--config` 支持四段文案等完整配置。详细参数：

```sh
node scripts/create-project.mjs --help
node scripts/verify-video.mjs --help
```

从仓库根目录对成片验收：

```sh
node scripts/verify-video.mjs ./my-brand-film/brand-film.mp4 \
  --duration 15 --fps 60 --width 1920 --height 1080 \
  --out ./my-brand-film/verification \
  --at '3.1,6.5,9.5,12'
```

验收会生成 JSON 报告、抽帧和联系表。退出码 0 只代表技术规格通过；Agent 仍需看文字、Logo、运动和转场，检查实际音频。报告保留人工审阅待办，不把自动检查冒充视觉认可。

模板当前固定为 **15 秒 / 1920×1080 / 60 fps**。Skill 可指导其他规格的创作，但修改比例或时长需要一起调整摄影、排版、时间轴和声音；仅替换配置不能完成这种改版。

## 已做验证

2026-10-12，在 macOS / Node.js 22 上由独立 Agent 换用「澄光研究所」品牌、青绿配色和本地授权字体，从初始化、安装、检查到完整渲染跑通。结果为 15 秒、1920×1080、60 fps、900 帧，含 48 kHz 双声道 AAC；已查看最终 MP4 的稳定画面与转场。字体供应和本机字体回退两条路径均通过运行检查。保留的 8 条 lint 提示是连续场景的组织建议，无错误。

验收脚本另做了错误时长、缺少音轨、允许静默和拒绝覆盖非空目录的正反测试。声音完成信号测量；该模板测试不声称人工试听或用户审美认可。其他系统与无网络环境仍需在目标机器验证。

## 仓库结构

- `SKILL.md`：Agent 入口和决策流程。
- `references/`：创意导演、渲染约定、验收和案例复盘，按需读取。
- `scripts/create-project.mjs`：创建独立可移植工程，不覆盖已有内容。
- `scripts/verify-video.mjs`：检查最终视频并生成视觉审阅材料。
- `assets/starter/`：参数化三维动画、文字时间轴与原创声音脚本。
- `examples/doubao-work/`：已渲染案例及当次验收记录。
- `agents/openai.yaml`：Codex 展示与调用元数据。

依赖固定为 `hyperframes@0.8.147`、`three@0.181.2`、`gsap@3.14.2`。正式工程安装后请保留其 `package-lock.json`。Skill 不自动发布作品、不上传素材、不发送反馈。

## 许可

作者编写的 Skill 和源代码采用 [MIT](LICENSE)。案例中的品牌名称与标志属于各自权利方，概念作品不表示官方合作或背书；其品牌素材不随代码许可转授权。依赖与字体另遵各自许可，见 [THIRD_PARTY.md](THIRD_PARTY.md)。
