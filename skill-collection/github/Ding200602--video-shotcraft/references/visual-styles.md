# 解说视频视觉风格库

> 小型解说视频（竖版/横版皆可）的视觉风格选型手册。每种风格给：
> 识别特征 → 动态语汇 → 复刻路径（[代码]=HTML/Remotion 可直接写；[图+H3]=agnes-image 出静帧、本地 H3 关键帧锚定动化；[云API]=可灵/即梦/Vidu i2v 出角色表演）→ 可直接粘贴的生成关键词。
> **本地优先原则（重要）**：写实感来自"首帧质量 + 风格的动态语汇"，不来自视频生成分辨率。
> 乐高/纸片拼贴/毛毡/剪纸这些手作风格的动态本质是"12fps 定格抖动、缓慢推进、微动作"——
> 正是本地 H3 首尾帧锚定的舒适区：agnes-image 出高质量首帧（一张图，便宜且任何机器可行），
> H3 只负责让画面微动。真正必须上云的只有"复杂角色表演"（走动手势表情对话），
> 而解说视频应通过风格选型与镜头设计（动作简单化、一镜一动作）把它压缩到接近零。
> 选型原则与三引擎分工决策树一致：精确数据线条交给代码，静态质感图+简单动效交给本地 H3，云 API 是兜底而非默认。
> 风格会过气：同一系列连用 3-4 期必须换风格（防 homogenization/被判重）。

---

## 1. 乐高写实风（Photoreal Brickfilm）

**识别特征**：一切都由真实存在的乐高零件拼成——建筑、浪花、爆炸烟雾都是砖块；微距景深（真实镜头拍微缩模型的感觉）；定格动画的轻微抖动（12-15fps on twos）；人仔手肘不能弯、腿不能拉伸，《乐高大电影》式的"photoreal stop-motion hybrid"。

**动态语汇**：逐帧微位移的步态抖动；砖块逐层"咔哒"堆叠成型（Build-up reveal）；人仔表情只靠眉毛贴纸+头角度；镜头放低到人仔视线高度（"进入他们的世界"，不要俯拍玩具感）；恒定灯光模拟台灯打光。

**为什么适合解说**：怀旧+玩具感自带亲切幽默；"把复杂世界重新拼装"的隐喻天然契合"拆解讲解"类内容（讲解金融=用砖块搭银行）。

**复刻路径**：本地优先——场景/表演镜头全部"agnes-image 出乐高风首帧 → 本地 H3 微动（推进/抖动/简单位移）" [图+H3]；砖块堆叠成型、数据标签 [代码]。只有人仔连续走动+手势对话才考虑 [云API]，且可通过"一镜一动作"设计规避。
**关键词（图）**：`photorealistic LEGO diorama, minifigure {角色}, built entirely from real LEGO bricks, macro lens shallow depth of field, stop-motion film still, soft studio lamp lighting, slightly jerky pose, no smooth CGI look`
**关键词（视频）**：`brickfilm stop-motion style, animate on twos 12fps jitter, minifigure walks with stiff steps, camera at minifigure eye level, subtle handheld micro-shake`
**坑**：AI 容易生成"假乐高贴面"（平滑 CGI 壳）——必须强调 `built brick by brick, every surface made of studs`；镜头俯拍会瞬间变玩具宣传片。

---

## 2. Vox 纸片拼贴风（Editorial Paper-Collage）

**识别特征**：牛皮纸/纸板底（永远没有纯白背景）；撕纸边缘的手剪纸拼贴；胶带贴角、半调网点（halftone dots）、报纸剪报；剪贴字大标题；档案老照片当纸剪贴摆放在纸面上（带投影+撕边）；招牌动作"黄色荧光笔扫过文献关键字句"（highlight sweep，Vox 黄已成风格图腾）。

**动态语汇**：2.5D 视差推近（纸面分层：背景纸纹理/中层剪贴/前景标签，镜头缓推产生层间错动）；元素"啪"地拍上纸面（带 2 帧过冲）；标注箭头手绘感生长；地图推近+国家填色+引线标注；图表在旁白念到数字那一刻才生长（数据回答旁白）；**12fps on twos 卡顿感**——手工感的来源，比丝滑动效更"编辑感"。

**为什么适合解说**：看起来像"解释性内容"本身，观众天然放低防御；静音可看（剪贴标签承载信息）；"一份档案被摆上桌面"的节奏天然带权威感。

**复刻路径**：整版拼贴海报 [图+H3]（agnes-image 出 poster、H3 做推近/元素拍入）；荧光笔扫字、箭头生长、标签打入 [代码]（HTML/CSS 即可，与现有小黑豆手绘风无缝混用）；复杂运镜段落 [云API]。
**关键词（图）**：`editorial paper collage poster, kraft paper background, torn construction paper shapes, taped newspaper clippings, halftone dot texture, cutout typography headline, yellow highlighter swipe on quote, handmade scrapbook aesthetic, drop shadows, flat-lay top-down`
**关键词（视频）**：`2.5D parallax slow push-in on paper collage, elements slap onto paper with 2-frame overshoot, 12fps stop-motion stutter, highlighter sweeps across text`
**坑**：别做成"完美平面设计"——Vox 艺术总监原话：太完美就像广告而不是编辑内容；故意留手作瑕疵。黄色高亮每期重复 1-2 次即可，多了廉价。

---

## 3. 火柴人手绘风（Stick-Figure / xkcd / 白板动画）

**识别特征**：圆头+单线肢体的极简小人；不稳的手绘线条（wobbly line）；大面积留白（xkcd 是纯白，白板动画是白板/黑板）；角色区分只靠帽子/发型；情绪全靠肢体姿态表达（不画脸，靠手臂挥动、歪头、身体倾斜）；偶尔一个蓝色（图表）/暗黄（高亮）点缀。

**动态语汇**：边讲边画（draw-on，白板动画核心：讲到哪画到哪，与小黑豆白纸黑墨风同源）；线条抖动重绘（boiling line，每 2 帧轻微扰动让静止线条"活着"）；火柴人物理夸张（被砸扁、被抛物线飞出）；黑板粉笔变体（白线深底）。

**为什么适合解说**：零视觉装饰直达想法本身——xkcd 的信念"想法是主角，画面让路"；观众群里程序员/工程师占比高时是身份信号；制作成本全场最低。

**复刻路径**：几乎 100% [代码]——SVG 描边动画 + feTurbulence 抖动滤镜（现有小黑豆场景的 `wob` filter 直接复用）；boiling line 用 CSS steps() 切换 2-3 个滤镜 seed 即可。
**关键词（图，仅需底图时）**：`hand-drawn stick figure comic, wobbly black ink lines on white paper, xkcd style, expression through body pose only, hat to differentiate character, minimal, one blue accent`
**坑**：极简≠简陋——姿态必须精心设计（一张好火柴人 = 一张好速写）；连续元素出场间隔不超过 2s，否则白纸显得空（这是现有 FDE 视频验证过的教训：起笔 1.5s 内必须出第一笔）。

---

## 4. 黏土定格风（Claymation）

**识别特征**：橡皮泥/黏土手工质感（指纹、轻微不均匀）；《超级无敌掌门狗》《加州葡萄干》式复古；角色可有弹性变形（黏土独有的 squash 远超普通卡通）。

**动态语汇**：on twos 定格抖动；黏土变形过渡（一个物体捏成另一个物体 = 概念转换的完美隐喻）；桌面微缩布景+毛毡/纸板道具。

**为什么适合解说**：复古温情+幽默；"捏出来"的转场天然适合讲"演化/改造/升级"类主题。

**复刻路径**：角色表演 [云API]；场景质感静帧 [图+H3]；文字标签 [代码]。
**关键词（图）**：`claymation still, handmade plasticine character, visible fingerprint texture, miniature felt and cardboard set, soft tungsten lighting, stop-motion film frame, Aardman style`
**关键词（视频）**：`stop-motion clay animation on twos, clay morphing transition, subtle frame jitter, handcrafted miniature set`

---

## 5. 毛毡/织物风（Felt & Yarn）

**识别特征**：羊毛毡、毛线、布料质感；针脚线迹可见；温暖低饱和配色。近两年 AI 玩具化滤镜潮（针织世界）的主力风格。

**动态语汇**：布料元素"掀开/缝上"转场；毛线生长成图表线条（毛线球滚出折线图）；针毡戳戳乐节奏。

**复刻路径**：本地优先 [图+H3]；数据/文字 [代码]。
**关键词（图）**：`needle felted wool diorama, yarn and fabric textures, visible stitching, cozy warm palette, handmade stop-motion set, soft diffused light`

---

## 6. 剪纸定格风（Paper-Cut / 皮影）

**识别特征**：分层剪纸+关节铆接人偶（Lotte Reiniger《阿赫迈德王子》/中国皮影）；逆光彩色玻璃感或牛皮纸单色；铰链转轴可见。

**动态语汇**：关节摆动式行走（定格）；剪纸层左右滑移换景（舞台侧幕逻辑）；光源变色转场（昼→夜改灯光滤镜）。

**为什么适合解说**：讲历史/文化题材无敌（自带"古老智慧"质感）；中国风题材可直接嫁接皮影语汇，国际题材显差异化。

**复刻路径**：[图+H3] 为主（剪纸人物动作简单，本地 H3 摆动即可）；转场 [代码]。
**关键词（图）**：`paper-cut shadow puppet style, layered cardstock with visible joint hinges, backlit translucent color, silhouette character, Lotte Reiniger style, craft paper texture`

---

## 7. 扁平宇宙风（Kurzgesagt Flat）

**识别特征**：Kurzgesagt 频道标志风——超扁平矢量、高饱和宇宙配色（深蓝紫底+荧光橙青点缀）、圆润几何角色、巨大留白+聚焦光效、鸟形吉祥物。

**动态语汇**：弹性缩放入场（overshoot ease）；星球/天体绕转；剖面图"剥开"显示内部；色块整体切换转场（整屏颜色一拍翻页）。

**为什么适合解说**：科普类黄金标准；10 分钟长视频不疲劳（色彩系统严格）。

**复刻路径**：[代码] 为主（纯矢量，Remotion/HTML/CSS 直接画，弹性动画 ease-out-back 全覆盖）；复杂角色小表演 [云API]。
**关键词（图）**：`flat vector illustration, Kurzgesagt style, deep space navy background with vibrant orange and teal accents, rounded geometric shapes, soft glow, minimal`
**坑**：配色纪律是生命线——底色/主色/强调色三色封顶，超过就变 PPT。

---

## 8. 工程蓝图风（Blueprint / Technical Drafting）

**识别特征**：深蓝图纸底+白色制图线（或反向：牛皮纸+铅笔线）；尺寸标注线、剖视图、图例框、盖章（APPROVED/草稿印章）；等轴测视图。

**动态语汇**：制图笔逐线绘制（同小黑豆 draw-on）；剖视图层"炸开"（exploded view 逐层分离）；印章"哐"地盖下；游标卡尺/标注线测量动画。

**为什么适合解说**：讲产品架构/系统设计/流程拆解的天然外壳；与现有小黑豆手绘体系可 1:1 换肤（换底色+线宽+加标注框）。

**复刻路径**：100% [代码]（SVG 描边 + 虚线标注 + 等轴测变换）。
**关键词（图）**：`technical blueprint schematic, white drafting lines on deep blue paper, dimension annotations, exploded view diagram, stamp marks, isometric view`

---

## 选型速查

| 风格 | 制作主力 | 适合题材 | 单期成本 | 保鲜度 |
|---|---|---|---|---|
| 乐高写实 | 图+H3（本地） | 幽默拆解、怀旧、商业史 | 中 | 高（目前国内少） |
| Vox 纸片拼贴 | 图+H3+代码 | 新闻解读、档案故事、财经 | 中 | 中（海外已泛化，国内仍新鲜） |
| 火柴人手绘 | 纯代码 | 观点、程序员向、快节奏吐槽 | 低 | 中（看脚本功力） |
| 黏土定格 | 图+H3（本地） | 温情、复古、演化类 | 中 | 高 |
| 毛毡织物 | 图+H3（本地） | 治愈、生活方式、测评 | 中 | 高 |
| 剪纸定格 | 图+H3（本地） | 历史、文化、中国风 | 中 | 高 |
| 扁平宇宙 | 纯代码 | 科普、太空、医学 | 低 | 中（全球已饱和） |
| 工程蓝图 | 纯代码 | 技术拆解、架构、流程 | 低 | 高 |

**混用规则**：一支视频主风格 1 个 + 点缀风格 1 个（如小黑豆手绘主体 + Vox 黄色高亮扫）；换风格换整期，不在同期中段换。
