# 《晚风未读》Live2D 模型与动画详细规格文档

> **文档编号**：`DOC-21`  
> **版本**：`v1.0`  
> **适用岗位**：角色原画 / 拆分师、Live2D 绑定师、技术美术（TA）、前端动画程序、QA 测试  
> **唯一事实来源**：本文档严格遵循 [00_设计圣经.md](00_设计圣经.md)（Canon）并参考 [01_策划总览.md](01_策划总览.md)。若出现设定冲突，一律以设计圣经为准。所有表情 ID、动作 ID、角色 ID、节点编号及数值规则均与设计圣经第 6、7、10、11 节保持完全一致；确因工程落盘需要新增的资源编号统一登记于文档末尾《附录：新增资源编号》。

---

## 目录

1. [总体技术规范与模型架构](#1-总体技术规范与模型架构)
2. [PSD 原画分件与命名规范（江屿 A / B）](#2-psd-原画分件与命名规范江屿-a--b)
3. [完整参数定义表（江屿通用参数体系）](#3-完整参数定义表江屿通用参数体系)
4. [物理演算分组规格（physics3.json）](#4-物理演算分组规格physics3json)
5. [表情文件（exp3.json）完整数值表](#5-表情文件exp3json完整数值表)
6. [动作文件（motion3.json）完整规格表](#6-动作文件motion3json完整规格表)
7. [运行时动画控制规范（供前端程序实现）](#7-运行时动画控制规范供前端程序实现)
8. [配角模型与动画规格](#8-配角模型与动画规格)
9. [性能优化、画质分级与降级方案](#9-性能优化画质分级与降级方案)
10. [制作管线、工时估算与模型验收检查表](#10-制作管线工时估算与模型验收检查表)
11. [附录：新增资源编号](#11-附录新增资源编号)

---

## 1. 总体技术规范与模型架构

### 1.1 SDK 版本与导出文件规范

本作运行在 Web 浏览器端（技术栈：`Vite + TypeScript + PixiJS v7 + pixi-live2d-display (cubism4) + Live2D Cubism Core`）。为确保主流桌面端与移动端浏览器（Chrome、Safari、Edge、移动端 WebView）100% 稳定加载，所有 Live2D 资产必须遵守以下 SDK 锁定规则：

| 规范项 | 强制要求 | 说明与工程约束 |
|---|---|---|
| 制作软件版本 | Live2D Cubism Editor `4.2.04` 或 `5.0.06` | 团队内模型师若使用 5.0 制作，**导出时必须向下兼容** |
| MOC3 导出格式 | **Cubism 4.2（moc3 v4）** | 导出弹窗选择 `SDK 4.2 / Cubism 4.2 Compatible`；禁止勾选仅 Cubism 5.0 Core 支持的专属混合模式扩展（除非前端确认升级 `live2dcubismcore.min.js` 至 5-r.1 且更新 `pixi-live2d-display` 适配层） |
| 混合模式限制 | 仅限 `Normal` 与 `Additive` | `Multiply` 仅在 Cubism 4.2+ Core 实测通过后允许用于脸颊阴影/腮红层，否则由原画直接在贴图内烘焙或改为 `Normal` 半透明叠色 |
| 配置文件编码 | UTF-8（无 BOM） | 所有 `.model3.json`、`.physics3.json`、`.pose3.json`、`.exp3.json`、`.motion3.json`、`.cdi3.json` 必须为标准 JSON，路径中严禁出现中文与空格 |
| 帧率基准 | 动作导出 `30 FPS`，物理模拟 `60 FPS` | 前端渲染随屏幕刷新率插值（PC 60fps / 移动端 ≥30fps），Cubism 内核自动按 `deltaTime` 对 30fps 关键帧做三次贝塞尔插值 |

#### 标准资产目录树

江屿两套外观（`A` 男生版、`B` 女生版）共用同一套 `expressions/` 与 `motions/` 文件，以最小化打包体积并保证剧情演出零偏差。服务端与 Vite 静态资源目录严格按以下结构组织：

```text
public/assets/live2d/
├── shared/
│   └── jiangyu/                        # 江屿 A/B 半身与全身共用的逻辑资产
│       ├── expressions/                # 11 个 exp3.json（全小写下划线，对应圣经 10.2）
│       │   ├── calm.exp3.json
│       │   ├── smile.exp3.json
│       │   ├── laugh.exp3.json
│       │   ├── shy.exp3.json
│       │   ├── surprised.exp3.json
│       │   ├── sad.exp3.json
│       │   ├── tear_smile.exp3.json
│       │   ├── pout.exp3.json
│       │   ├── serious.exp3.json
│       │   ├── confused.exp3.json
│       │   └── flustered.exp3.json
│       └── motions/                    # 23 个 motion3.json（对应圣经 10.3 含 nod、think）
│           ├── idle_breath.motion3.json
│           ├── idle_window.motion3.json
│           ├── ... (共 23 个文件)
│           ├── nod.motion3.json
│           └── think.motion3.json
├── jiangyu_a_half/                     # 江屿外观 A（男生）半身主模型
│   ├── jiangyu_a_half.model3.json
│   ├── jiangyu_a_half.moc3
│   ├── jiangyu_a_half.physics3.json
│   ├── jiangyu_a_half.pose3.json
│   ├── jiangyu_a_half.cdi3.json
│   ├── textures_hd/                    # PC 高画质：2048x2048 × 2
│   │   ├── texture_00.png
│   │   └── texture_01.png
│   └── textures_sd/                    # 移动端/低画质：1024x1024 × 2
│       ├── texture_00.png
│       └── texture_01.png
├── jiangyu_a_full/                     # 江屿外观 A（男生）全身变体（撑伞 + 天台远景）
│   └── ... (结构同上，含 umbrella 贴图区)
├── jiangyu_b_half/                     # 江屿外观 B（女生）半身主模型
├── jiangyu_b_full/                     # 江屿外观 B（女生）全身变体
├── xiaoman_half/                       # 陈小满精简 Live2D（半身）
│   ├── xiaoman_half.model3.json
│   ├── xiaoman_half.moc3
│   ├── xiaoman_half.physics3.json
│   ├── xiaoman_half.pose3.json
│   ├── expressions/                    # 6 个 xm_*.exp3.json
│   ├── motions/                        # 5 个 xm_*.motion3.json + xm_idle.motion3.json
│   └── textures_hd/ & textures_sd/     # 1024x1024 × 1 (SD 降级为 512x512 或共用 1024)
└── zhou_half/                          # 老周精简 Live2D（半身）
    ├── zhou_half.model3.json
    ├── ...
    ├── expressions/                    # 4 个 zh_*.exp3.json
    └── motions/                        # 3 个 zh_*.motion3.json + zh_idle.motion3.json
```

> **前端加载说明**：`jiangyu_*` 的 `.model3.json` 中 `FileReferences.Expressions` 与 `FileReferences.Motions` 使用相对路径 `../shared/jiangyu/expressions/...`（或由前端 `ModelLoader` 在实例化前统一重写为 CDN/打包绝对路径），同时根据运行设备的画质档位动态替换 `Textures` 指向 `textures_hd/` 或 `textures_sd/`。

---

### 1.2 画布规格与网格密度预算

为避免低端移动端 WebGL 顶点着色器瓶颈以及过深变形器导致的 CPU 矩阵递归开销，各等级模型必须严格控制在以下预算红线之内：

| 模型规格档位 | 原画 PSD 画布 (px) | 有效可见区域 (Model Bounds) | ArtMesh 数量上限 | 总顶点数上限 | 总多边形 (Triangles) 上限 | 变形器总数上限 (Warp+Rot) | 变形器最大嵌套层数 | Clipping Mask 上限 |
|---|---|---|---|---|---|---|---|---|
| **江屿半身主模型 (`half`)** | `3000 × 4000` | 膝上大腿中部～头顶留白 350px | ≤ 140 | ≤ 11,000 | ≤ 17,500 | ≤ 160 | ≤ 4 层 | ≤ 14（同时生效 ≤ 10） |
| **江屿全身变体 (`full`)** | `3000 × 5200` | 鞋底留白 150px～头顶（含举伞顶部留白 450px） | ≤ 175 | ≤ 14,000 | ≤ 22,000 | ≤ 195 | ≤ 4 层 | ≤ 16（同时生效 ≤ 12） |
| **陈小满精简版 (`xiaoman_half`)** | `2400 × 3200` | 胯部～头顶留白 300px | ≤ 75 | ≤ 5,500 | ≤ 8,500 | ≤ 80 | ≤ 3 层 | ≤ 8 |
| **老周精简版 (`zhou_half`)** | `2400 × 3200` | 胯部～头顶留白 300px | ≤ 60 | ≤ 4,200 | ≤ 6,500 | ≤ 65 | ≤ 3 层 | ≤ 6 |

#### 网格布线硬性规范（供 Live2D 绑定师执行）

1. **面部高密区**：眼球、上下眼睫毛、眼皮、嘴唇边缘必须使用手工精修网格（非自动网格）；眼睫毛弧线至少布置 `12~16` 个边界点，确保闭眼与笑眼曲线平滑无折角。
2. **发丝与柔性区**：前发、侧发、后发、领带/领结、衣摆需按重力自然垂坠走向布置均匀四边形网格（经纬线排列），单根主发束横向 3~4 点、纵向 8~12 点；避免出现细长锐角三角形（易在物理大风摆动时撕裂贴图）。
3. **刚性区精简**：拍立得相机机身、智能手机、眼镜框、书本/日记本等硬质道具采用极简外框网格（每件 `8~24` 个顶点即可），禁止对硬物套用高频扭曲 WarpDeformer。
4. **半身模型底边处理**：`half` 模型下边缘终止于大腿中上部（约画布 `Y = 3850px` 处），严禁在大腿底部做硬切平边后悬空出现在屏幕内；画布最底端保持实色至 `3950px`，配合舞台脚底对齐坐标，确保放大、下移或镜头抖动（`# fx:shake`）时绝不露底边。

---

### 1.3 贴图集（Texture Atlas）规范

| 规范项 | PC 高画质 (`textures_hd`) | 移动端 / 低画质 (`textures_sd`) |
|---|---|---|
| 江屿半身 (`half`) | `2048 × 2048 × 2` 张 | `1024 × 1024 × 2` 张（由 HD 双三次滤镜无损重采样生成，UV 坐标 100% 通用） |
| 江屿全身 (`full`) | `2048 × 2048 × 2` 张 | `1024 × 1024 × 2` 张 |
| 陈小满 / 老周 (`half`) | `1024 × 1024 × 1` 张 | `1024 × 1024 × 1` 张（低画质可降至 `512 × 512 × 1`） |
| 文件格式与透明通道 | PNG-32，**Straight Alpha 或导出预设 Premultiplied Alpha 统一对齐**（本项目统一使用 `pixi-live2d-display` 默认读取方式：Cubism 导出时勾选 **Premultiplied Alpha = false**，交由 Pixi Texture 加载时统一预乘，禁止混用导致白边/黑边） | 同左 |
| 贴图边缘留白（Margin） | ≥ `10 px`（2048 基准），降级到 1024 后仍保留 ≥ `5 px` 防 Mipmap 渗色 | ≥ `5 px` |
| 单张磁盘体积预算 | 经 `pngquant / oxipng` 无损/视觉无损压缩后，单张 2048 ≤ `1.2 MB`，单张 1024 ≤ `380 KB` | 同左 |

#### 江屿双贴图分区规划（保证面部永不糊）

- **Texture 00（高频高精度区，有效缩放率 90%~100%）**：
  - 全部面部部件（脸底、耳朵、五官、眼白、虹膜、高光、眼泪、眉毛、口腔全套、腮红、黑影）
  - 前发、侧发、鬓角、呆毛
  - 颈部、领口、领带/领结
  - 高频出现的手型（自然手、绞手指手、握相机/按快门手）
- **Texture 01（中低频与切换部件区，有效缩放率 55%~80%）**：
  - 校服躯干、后发大块面、下半身长裤/百褶裙与腿鞋（仅 `full`）
  - 其余手型与手臂切换件（递物手、持手机手、持伞手、挥手）
  - 道具件（拍立得相机、交换日记本、智能手机、折叠透明伞伞面与伞骨）

---

### 1.4 半身主模型与全身变体的切换机制

根据设计圣经第 5、10.3 节与总览第 8.2 节，江屿存在两类构图需求：
1. **半身主模型（`jiangyu_{a|b}_half`）**：承担约 85% 的剧情场景（研学教室、图书馆、正午天台近中景、活动室、便利店、礼堂、车站等），画面精度最高、显存占用更低。
2. **全身变体（`jiangyu_{a|b}_full`）**：承担两类特殊演出场景——
   - **周四暴雨公交站（`busstop`）**：开启透明伞，播放 `umbrella_hold` 循环，表现单手撑伞、雨滴打伞面、另一手微动与暴雨风力摆动；
   - **天台远景（`rooftop` 黄昏入场 / 终章拉远全景 / 站台远景送别）**：收起雨伞（`ParamUmbrella = 0`），展现完整站姿轮廓、大风吹拂衣摆/裙摆与长发，与旧钟楼剪影构成电影感构图。

> **架构优化决策**：不单独制作“撑伞模型”和“天台远景模型”两套全身资产，而是将二者合并为统一的 `jiangyu_{a|b}_full` 模型，由离散参数 `ParamUmbrella`（`0` = 常规全身远景站姿，`1` = 撑伞状态）控制伞体显示与持伞手臂切换组。这可直接减少 1 套完整建模工期（节省约 6~8 人日）。

#### 运行时切换与状态同步协议

| 切换触发条件 | 预加载时机 | 切换方式与耗时 | 状态保留清单 |
|---|---|---|---|
| 半身 → 全身（进入周四 `busstop` 或天台远景镜头） | 上一场景最后 2 句台词前异步静默预加载 `jiangyu_{a|b}_full` | 优先随 `# bg:... trans:fade` 切景黑屏/淡出间隙**零感无缝替换**；若在同场景拉远（如天台特写切远景），执行 `250ms` 位置对齐 + 交叉溶解 | 完整拷贝当前活跃的 `ExpressionID`、所有自定义情绪参数（`ParamCheek`、`ParamTear`、`ParamShadow`）、视线目标向量及眨眼计时器 |
| 全身 → 半身（公交站切特写 / 天台远景推近至独白特写） | 进入远景后后台常驻半身缓存，切回时无需重新解码贴图 | 同背景内做镜头推近动画（`350ms EaseInOutCubic`），在缩放比跨过 `1.35x` 的瞬间以对齐双眼中点坐标完成实例切换 | 同上，且保证口型振幅连续不掉帧 |
| 全身变体 vs 过程 CG 边界 | — | `cg_busstop`（雨中撑伞特写）仅在周四暴雨初遇瞬间或真相线坦白定格时作为静态/视差全屏 CG 切入；公交站全部对话、5 个情绪锚点（`D4-AN1`~`D4-AN5`）、沉默点 `D4-K5` 及真相判定 `D4-TR` 均运行在 `jiangyu_{a|b}_full`（`ParamUmbrella=1`）Live2D 之上。`cg_rooftop_sunset` 同理，仅在终章关键定格与结局转场处覆层呈现。 | 切入 CG 时 Live2D 暂停渲染但保留内存句柄，退回对话时 1 帧恢复 |

---

### 1.5 江屿 A / B 双外观共用参数与坐标对齐约定

江屿在序章 `P-01` 允许玩家自由选择外观 A（男生）或外观 B（女生），并共用全部剧本、11 个表情文件与 23 个动作文件。模型师制作两套模型时必须严格执行以下**跨外观兼容契约**：

1. **参数 ID 与数值范围 100% 同构**：
   - `jiangyu_a_*` 与 `jiangyu_b_*` 必须包含**完全一致的参数 ID 列表**、完全一致的 `Min / Default / Max` 及极性方向（例如 `ParamAngleX = +30` 永远表示角色头向右转[即朝屏幕右侧]，`ParamAngleY = +30` 永远表示抬头，`ParamEyeBallX = +1` 永远表示眼球看屏幕右侧）。
   - 对于性别差异化外观部件（如 A 为校服领带、B 为校服领结；A 为校服上衣下摆/长裤、B 为针织背心下摆/百褶裙），**禁止拆分成两个不同的参数名**，必须统一绑定到语义共用参数 `ParamRibbonOrTie` 与 `ParamClothSway` 上，由各自的 `physics3.json` 赋予不同物理摆动特性。
2. **关键骨骼与视觉基准点坐标对齐（以 `3000 × 4000` 半身原画画布为基准）**：

| 对齐基准点 | 规范像素坐标 `(X, Y)` | 容差上限 | 工程用途 |
|---|---|---|---|
| 画布中心纵轴（鼻梁中线） | `X = 1500 px` | `± 8 px` | 舞台 `pos:left/center/right` 绝对水平居中 |
| **双眼中点（主视觉锚点）** | `(1500, 1180)` | `± 12 px` | 镜头推近（`right` 靠近手势 / `zoom_in`）缩放原点、视线跟随原点、半身/全身切换锚点 |
| 嘴部中心基准点 | `(1500, 1400)` | `± 12 px` | 说话气泡/视觉焦点对齐 |
| 下巴底端基准线 | `Y = 1510 px` | `± 15 px` | 低头动作 `shy_down` 防遮挡领口基准 |
| 双肩旋转轴心（左 / 右） | `(1140, 1820)` / `(1860, 1820)` | `± 25 px` | 保证 `ParamBodyAngleX/Z` 倾身幅度观感一致 |
| 举相机取景器对齐点（`camera_raise` 终态） | `(1500, 1210)`（遮挡右眼附近） | `± 20 px` | 保证 A/B 举起外婆拍立得相机时，取景框均精确对准右眼，不出现相机挡住鼻梁或偏离脸颊的穿帮 |
| 胸前递物点（`hand_over` 终态） | `(1500, 2260)` | `± 25 px` | 递出相机或交换日记本时视觉焦点位于对话框上方黄金区 |
| 头顶物理安全上界（含呆毛） | `Y ≥ 380 px` | 禁止越界 | 抬头或跳跃（`surprise_back`）时不切顶 |

3. **体型身高差异的处理方式**：
   - 美术上允许江屿 A（男生）在肩宽、下颌线、身高视觉感上略高于/宽于江屿 B（女生）（例如 A 肩宽约 740px、B 肩宽约 640px；B 头顶在画布 Y 轴比 A 略低 40~60px 仅反映在原画构图或前端全局 `scale/offsetY` 微调表），但**在 Cubism 逻辑坐标系中，双眼中点必须在画布对齐基准容差内**，若设计要求 B 比 A 视觉矮约 3%，则由前端 `StageLayout` 对 `jiangyu_b` 统一施加 `offsetY: +18px` 的舞台配置偏置，而不破坏模型内部动作坐标对齐。

---

## 2. PSD 原画分件与命名规范（江屿 A / B）

### 2.1 PSD 交付通用标准

1. **基础画布**：半身 `3000 × 4000 px`，全身 `3000 × 5200 px`，`300 DPI`，色彩配置文件 `sRGB IEC61966-2.1`，`8-bit/Channel`。
2. **禁止项**：
   - 禁止存在任何 Photoshop 智能对象（Smart Object）、矢量形状层、文字层、调整图层（色相/饱和度、曲线、色彩平衡）及图层样式（投影、描边、内发光）；所有效果必须在交付前栅格化并烘焙至对应独立部件层。
   - 禁止存在未应用的图层蒙版与剪贴蒙版（除 Cubism 导入器允许自动识别的普通像素层外，蒙版关系需在分层文档标注，由绑定师在 Cubism 内重建 Clipping ID）。
   - 禁止保留参考线图层、草稿层、色块测试层或空图层。
3. **命名语法**：
   - 全部采用英文半角字母、数字与下划线，严格区分大小写：`<分组前缀>_<部件名>_<左右L/R>_<子层级>`。
   - **左右（L/R）定义规范**：严格遵循 Cubism 国际惯例——**以角色自身视角为准**（`L` = 角色左眼/左手，位于观众画面的**右侧**；`R` = 角色右眼/右手，位于观众画面的**左侧**）。原画师与绑定师务必统一确认，杜绝左右颠倒。

---

### 2.2 完整分层结构表（从顶层到最底层）

下表按 PSD 图层栈**由上至下（渲染先后顺序从前到后）**完整列出江屿模型的所有必需分件：

| 序号 | 所属图层组 | PSD 图层 ID | 中文名 | 左右拆分 | Clip 遮罩关系 | 补画要求 | A / B 外观差异 |
|---|---|---|---|---|---|---|---|
| 01 | `GRP_PROP_FRONT` | `Prop_Umbrella_RainFX` | 伞面溅射雨滴高光层 | 无 | Clip 至 `Prop_Umbrella_Canopy` | 仅 `full` 模型；做微弱透明亮斑 | 共用 |
| 02 | `GRP_PROP_FRONT` | `Prop_Umbrella_Canopy` | 透明折叠伞伞面（前层） | 无 | 无 | 仅 `full` 模型；半透明淡蓝灰，带白色伞骨压线与边缘滴水反光 | 共用 |
| 03 | `GRP_PROP_FRONT` | `Prop_Umbrella_Ribs` | 伞骨与伞顶金属帽 | 无 | 无 | 仅 `full` 模型；位于伞面内侧，补全金属中棒衔接点 | 共用 |
| 04 | `GRP_PROP_FRONT` | `Prop_Camera_FlashFX` | 相机闪光灯微亮片 | 无 | 无 | `Additive` 混合，平时透明度 0，快门瞬间闪亮 | 共用 |
| 05 | `GRP_PROP_FRONT` | `Prop_Camera_Counter` | 相机背面相纸计数窗“1” | 无 | Clip 至 `Prop_Camera_Body` | 清晰绘制复古机械红底白字数字“1”（对应 `D4-AN4` 线索 5 特写） | 共用 |
| 06 | `GRP_PROP_FRONT` | `Prop_Camera_ShutterBtn` | 拍立得快门按键 | 无 | 无 | 独立拆分以便按下位移 `ParamCameraShutter` | 共用 |
| 07 | `GRP_PROP_FRONT` | `Prop_Camera_Body` | 外婆的旧拍立得机身（持握版） | 无 | 无 | 复古米白+棕褐皮革质感，略带岁月划痕；正面镜头+侧方取景窗 | 共用 |
| 08 | `GRP_PROP_FRONT` | `Prop_Diary_Body` | 交换日记本（递出用） | 无 | 无 | 淡牛皮纸/米色布面硬壳本，边缘微卷，夹着半露的银杏叶书签 | 共用 |
| 09 | `GRP_PROP_FRONT` | `Prop_Phone_Screen` | 手机屏幕发光层 | 无 | Clip 至 `Prop_Phone_Body` | 青柠微光屏幕反光，用于 `type_phone` 夜聊照明氛围 | 共用 |
| 10 | `GRP_PROP_FRONT` | `Prop_Phone_Body` | 智能手机机身 | 无 | 无 | 简素深紫灰/磨砂黑手机壳 | 共用 |
| 11 | `GRP_ARM_FRONT` | `Hand_Camera_L` / `Hand_Camera_R` | 举相机双手（托机身+食指置快门） | 拆 L / R | 无 | R 手食指独立或含可弯曲网格以配合按快门；袖口衔接处向外补画 40px | A 手指略修长骨感；B 略纤细 |
| 12 | `GRP_ARM_FRONT` | `Hand_HandOver_L` / `Hand_HandOver_R` | 双手/单手递物手型 | 拆 L / R | 无 | 掌心托起角度，自然承托相机或日记本 | 同上 |
| 13 | `GRP_ARM_FRONT` | `Hand_FingersTwine` | 双手手指绞在一起组合件 | 合并双组 | 无 | 置于胸前偏下；细分为左拇指/右拇指/交叠指节 3 子层，支持微搓动 | 同上 |
| 14 | `GRP_ARM_FRONT` | `Hand_Phone_L` / `Hand_Phone_R` | 低头握手机双手（含右拇指独立层） | 拆 L / R + `Thumb_R` | 无 | `Thumb_R` 单独分层，用于打字轻点循环 | 同上 |
| 15 | `GRP_ARM_FRONT` | `Hand_Wave_R` | 挥手告别右手（掌心向前） | 仅 R | 无 | 含前臂与手腕自然旋转圆弧补画 50px | 同上 |
| 16 | `GRP_ARM_FRONT` | `Hand_Umbrella_L` | 单手持伞柄左手（含伞柄握把） | 仅 L | 无 | 仅 `full` 模型；补全伞柄弯曲挂钩与手指包覆关系 | 同上 |
| 17 | `GRP_ARM_FRONT` | `Arm_FrontSleeve_L` / `Arm_FrontSleeve_R` | 前抬动作专用前臂与衬衫袖口 | 拆 L / R | 无 | 与上述前抬手型共用上臂转轴，肘部画圆补全防折痕 | A 宽松直袖；B 略修身袖口 |
| 18 | `GRP_HAIR_FRONT` | `Hair_Ahoge` | 头顶呆毛 / 翘发 | 无 | 无 | 独立单根物理，发根埋入前发顶 30px | A 微翘短发簇；B 柔和细翘发 |
| 19 | `GRP_HAIR_FRONT` | `Hair_Front_Center` | 前发刘海中心主束 | 无 | 无 | 发根向上延伸 60px 至头顶，防止大风吹起露头皮 | A 偏分碎刘海略遮眉；B 空气感斜分刘海 |
| 20 | `GRP_HAIR_FRONT` | `Hair_Front_L` / `Hair_Front_R` | 前发左右副束 | 拆 L / R | 无 | 遮盖眉尾处可做微半透发梢（透明度 85%）方便露眉传情 | A 利落碎发；B 柔和弧度刘海 |
| 21 | `GRP_HAIR_FRONT` | `Hair_Front_Sub_L` / `Hair_Front_Sub_R` | 前发细碎飘发丝（左右） | 拆 L / R | 无 | 轻盈高频摆动用 | A 极短细碎；B 较长轻盈 |
| 22 | `GRP_BROW` | `Brow_L` / `Brow_R` | 左右眉毛 | 拆 L / R | 无 | 置于前发下/或半透透出（采用 Cubism 透眉或置前发上方半透法，推荐**独立渲染在刘海之上且做低对比度柔和透出，或在发梢做半透明遮罩**，保证皱眉/委屈清晰可见） | A 略英气平直微细；B 柔和柳叶弯眉 |
| 23 | `GRP_FX_FACE` | `FX_Shadow_Forehead` | 额头至眼眶阴暗渐变阴影 | 无 | Clip 至 `Face_Base` | 从发际线向下渐变至鼻梁，色相偏晚空深紫 `#2C2248`，用于 `sad`/`serious`/`flustered` | 共用 |
| 24 | `GRP_FX_FACE` | `FX_Sweat_R` | 紧张冷汗滴（太阳穴侧） | 仅 R | 无 | 用于 `flustered` / `awkward_smile`，默认透明度 0 | 共用 |
| 25 | `GRP_FX_FACE` | `FX_Tear_Pool_L` / `FX_Tear_Pool_R` | 眼眶积泪反光层 | 拆 L / R | 无 | 紧贴下眼睑内缘的晶莹泪光，配合 `ParamTear` 渐显 | 共用 |
| 26 | `GRP_FX_FACE` | `FX_Tear_Drop_L` / `FX_Tear_Drop_R` | 滑落泪珠与细泪痕 | 拆 L / R | Clip 至 `Face_Base` | 独立沿脸颊滑落轨迹，受 `ParamTearFall` 驱动（用于 `tear_smile`） | 共用 |
| 27 | `GRP_EYE_L` / `R` | `Eye_EyelidCrease_L` / `R` | 双眼皮褶皱线 | 拆 L / R | 无 | 闭眼时平滑淡化，睁大惊讶时略上抬 | A 内双偏窄；B 自然柔和双眼皮 |
| 28 | `GRP_EYE_L` / `R` | `Eye_LashTop_L` / `R` | 上眼睫毛主弧线 | 拆 L / R | 无 | 需延伸覆盖闭眼宽度；另留眼尾独立小分支提升笑眼灵动感 | A 简洁偏直；B 眼尾微扬纤长 |
| 29 | `GRP_EYE_L` / `R` | `Eye_LashBottom_L` / `R` | 下眼睑轮廓线 | 拆 L / R | 无 | 极细暖灰褐线，笑眼时向上弓起 | 共用（B 略细柔） |
| 30 | `GRP_EYE_L` / `R` | `Eye_HighlightMain_L` / `R` | 眼球主高光（大点） | 拆 L / R | Clip 至 `Eye_White_L/R` | 含独立物理果冻微颤，含泪时亮度略升 | 共用 |
| 31 | `GRP_EYE_L` / `R` | `Eye_HighlightSub_L` / `R` | 眼球次高光（小碎光） | 拆 L / R | Clip 至 `Eye_White_L/R` | 位于虹膜下半部，增强透明感与日落反光质感 | 共用 |
| 32 | `GRP_EYE_L` / `R` | `Eye_Iris_L` / `R` | 虹膜与瞳孔本体（含晚空紫渐变） | 拆 L / R | Clip 至 `Eye_White_L/R` | 色相呼应代表色 `#6C5B9E`（深靛紫过渡到浅紫灰）；周边留 15px 溢色防眼球极限转动穿帮 | A 虹膜略偏横长清冷；B 略圆润通透 |
| 33 | `GRP_EYE_L` / `R` | `Eye_WhiteShadow_L` / `R` | 眼白上方睫毛投影 | 拆 L / R | Clip 至 `Eye_White_L/R` | 柔蓝紫半透投影，随闭眼略微下压 | 共用 |
| 34 | `GRP_EYE_L` / `R` | `Eye_White_L` / `R` | 眼白（作为眼球 Clip 蒙版底） | 拆 L / R | 无 | 暖象牙白（非死白 `#FFFFFF`，推荐 `#F9F7F6`），闭眼时沿中线缩放压扁 | A 略窄长；B 略圆润 |
| 35 | `GRP_EYE_L` / `R` | `Eye_LidSkin_L` / `R` | 眼睑补画皮肤层（上/下眼皮） | 拆 L / R | 无 | 完整覆盖整个眼眶与眼角 30px 范围，闭眼变形时严密遮盖眼白防露边 | 肤色与脸底一致 |
| 36 | `GRP_FACE` | `Face_Nose` | 鼻梁高光与鼻尖阴影点 | 无 | 无 | 极简日系点线结构，随 `AngleX` 做横向立体偏移 | A 鼻梁线略清晰；B 更轻柔 |
| 37 | `GRP_FACE` | `Face_Cheek_L` / `Face_Cheek_R` | 脸颊害羞红晕 + 细斜线 | 拆 L / R | Clip 至 `Face_Base` | 柔和桃粉渐变 + 极浅手绘斜线，由 `ParamCheek` 驱动显隐 | 共用 |
| 38 | `GRP_MOUTH` | `Mouth_LipTop` / `Mouth_LipBottom` | 上唇线与下唇柔影 | 无 | 无 | 闭嘴态为单线，张嘴时上下唇分离形成完整口型轮廓 | A 偏淡冷；B 略带自然浅粉润泽 |
| 39 | `GRP_MOUTH` | `Mouth_SkinMask_Top` / `Bottom` | 嘴周遮罩皮肤（可选法）或直接用口腔内壁 Clip | 无 | 无 | 推荐采用标准“口腔内壁做 Clip 底”法，详见 2.3 节 | 共用 |
| 40 | `GRP_MOUTH` | `Mouth_TeethTop` / `Mouth_TeethBottom` | 上排牙与下排牙 | 无 | Clip 至 `Mouth_Inside` | 柔和暖白，不可画逐颗牙缝黑线；大笑 `laugh` 时清晰露出上齿 | 共用 |
| 41 | `GRP_MOUTH` | `Mouth_Tongue` | 舌头 | 无 | Clip 至 `Mouth_Inside` | 淡暖粉，随 `MouthOpenY` 略微后缩 | 共用 |
| 42 | `GRP_MOUTH` | `Mouth_Inside` | 口腔内壁（Clip 蒙版底） | 无 | 无 | 深暖玫瑰褐 `#7A4248`，闭口时缩放高度趋近于 0 并退至唇线后 | 共用 |
| 43 | `GRP_FACE` | `Face_Base` | 头部面部轮廓底色与线稿 | 无 | 无 | 完整画至发际线顶端（补画完整光头蛋形轮廓防大风/抬头露空） | A 下颌线略利落；B 下颌略柔和圆润 |
| 44 | `GRP_FACE` | `Face_Ear_L` / `Face_Ear_R` | 左右耳朵 | 拆 L / R | 无 | 耳根向面部内侧补画 35px，随 `AngleX` 做透视藏露 | 共用 |
| 45 | `GRP_HAIR_SIDE` | `Hair_Side_L` / `Hair_Side_R` | 左右侧发主束（贴脸鬓角） | 拆 L / R | 无 | 发根向上延伸至颞部 50px，自然垂至下颌或锁骨 | A 利落鬓角至耳下；B 柔和修饰脸颊至锁骨 |
| 46 | `GRP_HAIR_SIDE` | `Hair_SideInner_L` / `Hair_SideInner_R` | 侧发内衬暗色层 | 拆 L / R | 无 | 填补转头 ±30° 时脸颊边缘与侧发间的缝隙 | A 极短衬层；B 垂至肩前 |
| 47 | `GRP_BODY` | `Neck_Shadow` | 头部投影在颈部的动态阴影 | 无 | Clip 至 `Neck_Base` | 低头时阴影向下拉长加深 | 共用 |
| 48 | `GRP_BODY` | `Neck_Base` | 颈部与锁骨区域皮肤 | 无 | 无 | 向上延伸进入下巴后方至少 120px，向下延伸进衬衫领口内至少 90px（严禁抬头时露白边） | A 颈部略宽、喉结处仅极浅光影不突兀；B 颈部纤细、锁骨柔和 |
| 49 | `GRP_ACCESSORY` | `Acc_CameraStrap_Front` | 挂在胸前的拍立得相机挂绳与垂挂态机身 | 无 | 无 | 平时未举相机时（`ParamHandCamera=0`）自然垂挂于胸腹处；举相机时隐藏或上拉衔接 | 共用 |
| 50 | `GRP_ACCESSORY` | `Acc_RibbonOrTie_Knot` | 领带结 / 领结中心结 | 无 | 无 | 独立旋转中心，位于衬衫最上扣处 | **A：深青灰斜纹校服领带结；B：深青灰校服缎面蝴蝶结中心** |
| 51 | `GRP_ACCESSORY` | `Acc_RibbonOrTie_Tail` | 领带垂摆 / 领结双飘带 | 无 | 无 | 绑定 `ParamRibbonOrTie` 物理摆动 | **A：单条长领带摆；B：左右双飘带+蝴蝶结双翼（建议拆 L/R）** |
| 52 | `GRP_CLOTH_TOP` | `Cloth_Collar_Front` | 校服衬衫前翻领 | 无 | 无 | 左右对称，内侧预留足够深度包覆颈部 | A 标准男式尖领；B 略柔和女式衬衫领 |
| 53 | `GRP_CLOTH_TOP` | `Cloth_Vest_Body` | 夏季/换季薄针织马甲或校服西装上衣主体 | 无 | 无 | 青川高中浅灰蓝/米白系清爽海滨校服风格；肩线及腋下向内补画 60px 防摆臂穿帮 | **A：偏直筒少年感校服衬衫+浅灰针织背心；B：微收腰少女感衬衫+同款浅灰针织背心** |
| 54 | `GRP_CLOTH_TOP` | `Cloth_Shirt_Base` | 内层白衬衫躯干与袖笼底 | 无 | 无 | 覆盖整个躯干防呼吸/弯腰露缝 | 同上 |
| 55 | `GRP_CLOTH_TOP` | `Cloth_Hem_Front` | 上衣下摆活动层 | 无 | 无 | 绑定 `ParamClothSway` 物理微摆 | A 衬衫/马甲平摆；B 马甲微弧摆 |
| 56 | `GRP_CLOTH_BOTTOM` | `Cloth_Bottom_Main` | 下装主层（长裤 / 百褶裙） | 无 | 无 | `half` 模型画至大腿中部；`full` 模型画完整。百褶裙需拆前片/左片/右片共 3 层支持海风吹拂 | **A：深藏青直筒校服长裤；B：深藏青格纹/纯色百褶校服裙（分前/左/右片）** |
| 57 | `GRP_LEG`（仅 `full`） | `Leg_L` / `Leg_R` + `Shoe_L` / `Shoe_R` | 左右腿、白袜与乐福鞋/帆布鞋 | 拆 L / R | 无 | 仅 `full` 模型；大腿根部向上补画入下装内 120px 防裙摆吹起穿帮 | A 校服裤管衔接帆布鞋；B 长袜+乐福鞋 |
| 58 | `GRP_ARM_NATURAL` | `Arm_Natural_L` / `Arm_Natural_R` | 自然垂放态手臂（大臂+前臂+自然手） | 拆 L / R（建议每侧拆 Upper/Lower/Hand 3段） | 无 | 肩关节画完整圆形补画 70px，肘关节圆形补画 50px，保证 `ParamArmLA/RA` 旋转不裂开 | A 袖型略宽松；B 略纤细 |
| 59 | `GRP_CLOTH_BACK` | `Cloth_Collar_Back` | 衬衫后领内壁 | 无 | 无 | 垫于颈部后方，防止抬头或转头时后领镂空 | 共用 |
| 60 | `GRP_HAIR_BACK` | `Hair_Back_L` / `Hair_Back_R` | 后发左右侧外展束 | 拆 L / R | 无 | 向上补画覆盖整个后脑勺防歪头露空 | **A：清爽短发后颈碎发；B：及肩中长直发/低马尾可散落双束** |
| 61 | `GRP_HAIR_BACK` | `Hair_Back_Center` | 后发中心主体层 | 无 | 无 | 位于所有身体部件之后，绑定 `ParamHairBack` 物理摆动 | **A：贴颈短发轮廓；B：中长垂顺后发主体（可拆中段+发尾）** |
| 62 | `GRP_PROP_BACK` | `Prop_Umbrella_BackCanopy` | 透明伞后半罩面与伞柄后段 | 无 | 无 | 仅 `full` 模型；位于人物后方，形成人物被伞包围的纵深立体感，半透雨雾感 | 共用 |

---

### 2.3 遮罩（Clipping Mask）专项规范

Cubism 在 WebGL 下渲染 Clipping Mask 需要额外的离屏纹理通道（Mask Buffer）。为保障中端移动端 ≥30fps，严格执行以下遮罩准则：

1. **核心 4 组必用遮罩**：
   - **左/右眼白组（2 组）**：`Eye_White_L` 裁切 `Eye_Iris_L`、`Eye_HighlightMain_L`、`Eye_HighlightSub_L`、`Eye_WhiteShadow_L`；右侧对称。
   - **口腔组（1 组）**：`Mouth_Inside` 裁切 `Mouth_TeethTop`、`Mouth_TeethBottom`、`Mouth_Tongue`。确保闭嘴（`ParamMouthOpenY = 0`）时 `Mouth_Inside` 压扁成线，牙齿与舌头绝对不溢出唇外。
   - **面部情绪贴片组（1 组）**：`Face_Base` 裁切 `Face_Cheek_L`、`Face_Cheek_R`、`FX_Shadow_Forehead`、`FX_Tear_Drop_L`、`FX_Tear_Drop_R`。确保转头至 `±30°` 极限角时腮红与阴影不会悬空浮出脸部轮廓线。
2. **次级可选遮罩**：
   - `Neck_Base` 裁切 `Neck_Shadow`（低头阴影）。
   - `Prop_Camera_Body` 裁切 `Prop_Camera_Counter`；`Prop_Phone_Body` 裁切 `Prop_Phone_Screen`；`Prop_Umbrella_Canopy` 裁切 `Prop_Umbrella_RainFX`。
3. **反模式禁令**：
   - **严禁嵌套遮罩**（例如禁止用已被 `Face_Base` 裁切的层再去裁切另一层，Cubism 不支持且会导致渲染异常）。
   - **严禁给头发大面积打整脸遮罩**（刘海透眉请通过调整刘海发梢半透明 Alpha 或将眉毛图层置前并压低对比度来实现，禁止额外占用重型高分辨率 Clip 通道）。

---

### 2.4 关键补画（Overpaint）清单

以下部位必须在 PSD 分件阶段彻底补画完整，禁止出现“默认正面看不见就留空”的偷工减料，模型验收时将通过拉满极限角逐项排查：

| 补画部位 | 最小补画量/范围 | 防止出现的问题 |
|---|---|---|
| 闭眼眼皮 `Eye_LidSkin` | 超出上下睫毛边界各 ≥ `30 px` | 睁闭眼、惊讶瞪眼、笑眼挤眉时露出皮肤底色缝隙 |
| 额头与发际线 `Face_Base` | 完整画出顶部蛋形头颅轮廓至头顶 | 天台/暴雨大风吹开前发时露出透明镂空 |
| 颈部上下两端 `Neck_Base` | 上延入下巴后 ≥ `120 px`，下延入领口内 ≥ `90 px` | `ParamAngleY = +30`（抬头）或 `-30`（低头）时下颌与颈部断开 |
| 衬衫后领与颈后衔接 | 后领内壁完整封口，宽出颈部两侧各 `40 px` | 左右大幅转头或歪头时领口出现白色空洞 |
| 双耳耳根 `Face_Ear_L/R` | 向脸颊内侧延伸 ≥ `35 px` | `ParamAngleX = ±30` 转头时耳朵与侧脸脱离 |
| 肩膀与肘部关节 | 关节交界处按圆形包络多画 `50~70 px` | `ParamArmLA/RA` 挥手、抬臂、举相机时袖口或手臂断裂 |
| 百褶裙内衬（B `full` 版） | 裙内大腿根向上补全 `120 px` + 深色安全底阴影 | 强风吹起裙摆时大腿顶部穿帮 |
| 伞柄握持与胸前挂绳 | 挂绳两端完整延至颈后领内 `60 px`；伞杆贯通至手掌上方 | 抬头、微倾身体或伞面摇晃时挂绳/伞杆悬浮断裂 |

---

### 2.5 手型与道具切换层矩阵及 Pose 互斥组

江屿共计 8 种手部/道具姿态。为杜绝两双手臂同时显示导致穿帮，在 `jiangyu_*.pose3.json` 中必须将互斥手臂部件配置为 **Part Group（互斥部件组）**，并由参数 `ParamHandPoseL` / `ParamHandPoseR` 精确控制显隐（跨姿态淡入淡出过渡时间固定为 `0.15s`）：

| 状态枚举值 | 状态名称 | 左臂/左手 (`L`) 显示层 | 右臂/右手 (`R`) 显示层 | 联动道具层 | 对应动作（motion3） |
|---|---|---|---|---|---|
| `0` | **自然垂放 (`Natural`)** | `Arm_Natural_L` | `Arm_Natural_R` | `Acc_CameraStrap_Front`（相机挂胸前） | `idle_breath`, `idle_window`, `look_at`, `look_away`, `shy_down`, `surprise_back`, `laugh_soft`, `laugh_big`, `interrupted`, `awkward_smile`, `walk_in`, `walk_out`, `turn_back`, `tear_smile`, `nod`, `think` |
| `1` | **手指绞在一起 (`FingersTwine`)** | `Arm_FrontSleeve_L` + `Hand_FingersTwine` | `Arm_FrontSleeve_R` + `Hand_FingersTwine` | 挂胸前相机微让位（Z 轴后移） | `hesitate_fingers`（沉默倒计时期间） |
| `2` | **举相机 (`CameraHold`)** | `Arm_FrontSleeve_L` + `Hand_Camera_L` | `Arm_FrontSleeve_R` + `Hand_Camera_R` | `Prop_Camera_Body` + `Counter`（胸前挂绳态隐藏） | `camera_raise` |
| `3` | **按快门 (`CameraPress`)** | 同 `2`（托稳机身） | 同 `2` + 右食指下压网格 | `Prop_Camera_Body` + `ShutterBtn` 下压 + `FlashFX` | `camera_shoot` |
| `4` | **递物 (`HandOver`)** | `Arm_FrontSleeve_L` + `Hand_HandOver_L` | `Arm_FrontSleeve_R` + `Hand_HandOver_R` | 由 `ParamPropItem` 决定：`1`=拍立得相机、`2`=交换日记本 | `hand_over` |
| `5` | **低头打字 (`PhoneHold`)** | `Arm_FrontSleeve_L` + `Hand_Phone_L` | `Arm_FrontSleeve_R` + `Hand_Phone_R` + `Thumb_R` | `Prop_Phone_Body` + `Prop_Phone_Screen` | `type_phone` |
| `6` | **撑伞 (`UmbrellaHold`，仅 `full`)** | `Arm_FrontSleeve_L` + `Hand_Umbrella_L` | **保持自由臂**（默认 `Arm_Natural_R`，可独立切换微举相机/轻捻挂绳） | `Prop_Umbrella_Canopy` + `Ribs` + `BackCanopy` + `RainFX` | `umbrella_hold`（周四暴雨公交站全场） |
| `7` | **挥手告别 (`Wave`)** | `Arm_Natural_L` | `Arm_FrontSleeve_R` + `Hand_Wave_R` | 胸前挂绳相机（可选隐藏） | `wave_goodbye` |

> **关键设计说明（解决周四暴雨公交站单手撑伞冲突）**：将撑伞手固定在**左手（`L`）**，保持**右手（`R`）**自由。这样在周四公交站 `umbrella_hold` 全程中，当触发 `D4-AN4`（看到相纸计数窗“1”）或 `D4-K5`（沉默犹豫）时，左手稳稳撑伞不穿帮，右手可顺滑执行轻抬胸前相机或手指摩挲相机挂绳的半身联动动作！

---

### 2.6 江屿 A（男生）与 江屿 B（女生）差异分件对照表

| 对比维度 | 江屿 A（男生外观 `jiangyu_a`） | 江屿 B（女生外观 `jiangyu_b`） | 共用参数与对齐约束 |
|---|---|---|---|
| 发型轮廓 | 偏分微凌乱碎短发，耳下干净利落，后发齐颈略带细碎发尾 | 空气斜分中长发，两侧长鬓发柔顺垂至锁骨，后发及肩偏下（可含双层后发增加海风飘逸感） | 共用 `ParamHairFront`/`Side`/`Back`，物理参数组分别调校质量与钟摆节数 |
| 五官风格 | 眼型偏清冷横长、内双、平直柔和少年眉、鼻梁线稍清晰 | 眼型略圆润通透、自然双眼皮、柔和细弯眉、眼睫毛眼尾微翘 | 眼眸中心坐标 `(1500, 1180)` 严格对齐，瞳孔色相统一为晚空紫 `#6C5B9E` |
| 领饰 | 校服斜纹领带（单垂摆） | 校服缎面领结（蝴蝶结翼+双飘带） | 共用 `ParamRibbonOrTie`，物理响应一致 |
| 校服上装 | 略宽松白衬衫 + 浅灰蓝薄针织马甲，肩线略宽平 | 贴合少女身形的白衬衫 + 同款浅灰蓝薄针织马甲，腰部微收 | 共用 `ParamBodyAngleX/Y/Z`、`ParamBreath`、`ParamClothSway` |
| 校服下装（`full`） | 深藏青直筒长裤 + 浅色帆布鞋 | 深藏青百褶裙（拆前/左/右 3 片）+ 白色中筒袜 + 棕色乐福鞋 | 共用 `ParamClothSway` / `ParamSkirtOrHem`；A 裤脚仅做极微小风动，B 百褶裙做明显海风拂动 |
| 体型微调 | 常规 1.0x | 舞台层可配置 `offsetY: +18px`，内部模型坐标不变 | 严禁因此破坏任何动作文件复用性 |

---

## 3. 完整参数定义表（江屿通用参数体系）

### 3.1 参数设计准则

1. **命名规范**：标准参数沿用 Live2D Cubism 4 官方 ID（保证 `pixi-live2d-display` 默认自动映射与 `.model3.json` 中 `EyeBlink`、`LipSync` 组自动生效）；全部自定义参数以 `Param` 开头采用大驼峰命名。
2. **极性统一**：
   - 水平轴 `X`：`-` 为观众视角左侧（角色右侧），`+` 为观众视角右侧（角色左侧）。
   - 垂直轴 `Y`：`-` 为向下（低头/下看/闭嘴），`+` 为向上（抬头/上看/张嘴）。
   - 旋转轴 `Z`：`-` 为头部向观众左侧倾斜（逆时针），`+` 为向观众右侧倾斜（顺时针）。
3. **关键帧点数控制**：每个参数在单变形器上严格限制关键帧点数（常规为 2~3 点，极少超过 5 点）；禁止对同一个 ArtMesh 同时绑定超过 2 个多点参数，防止组合键数指数爆炸（`3×3×3=27` 极易产生变形打结）。

---

### 3.2 头部与身体姿态参数

| 参数 ID | 中文名 | Min | Default | Max | 关键帧点数 | 驱动部件 / 变形器 | 备注与极性说明 |
|---|---|---|---|---|---|---|---|
| `ParamAngleX` | 头部左右转 (Yaw) | `-30` | `0` | `30` | 3 (`-30, 0, 30`) | 头部主变形器、五官透视位移、耳朵藏露、前/侧/后发视差 | `-30` 看左，`+30` 看右；与 `ParamAngleY` 做 9 点四角补正 |
| `ParamAngleY` | 头部上下仰俯 (Pitch) | `-30` | `0` | `30` | 3 (`-30, 0, 30`) | 头部主变形器、下颌阴影、颈部阴影拉伸、五官透视压扁 | `-30` 低头，`+30` 抬头；低头时强化 `Neck_Shadow` |
| `ParamAngleZ` | 头部左右歪头 (Roll) | `-30` | `0` | `30` | 3 (`-30, 0, 30`) | 头部旋转变形器（轴心位于第 1 颈椎即耳垂下方中点） | `-30` 左倾，`+30` 右倾；触发头发物理核心输入源 |
| `ParamBodyAngleX` | 身体左右转体 | `-10` | `0` | `10` | 3 (`-10, 0, 10`) | 躯干、肩部、校服领口、挂绳透视偏移 | `-10` 转向左，`+10` 转向右；与头部形成滞后错拍 |
| `ParamBodyAngleY` | 身体前后俯仰/微倾 | `-10` | `0` | `10` | 3 (`-10, 0, 10`) | 躯干上下微缩/拉展、肩膀微沉、胸口投影 | `-10` 含胸缩身（害羞/低落），`+10` 挺胸后仰（惊讶/深呼吸） |
| `ParamBodyAngleZ` | 身体左右重心晃动 | `-10` | `0` | `10` | 3 (`-10, 0, 10`) | 整体脊柱旋转变形器（轴心位于骨盆中点） | 带动全身重心摆动，用于 `walk_in`/`turn_back`/`laugh_big` |
| `ParamBreath` | 呼吸 | `0` | `0` | `1` | 2 (`0, 1`) | 胸腔微扩张、双肩上提 4~6px、头部微上浮 3px、领饰轻抬 | 由 Track 4 程序化正弦波驱动（周期约 3.2~3.8s） |
| `ParamShoulderL` | 左肩独立耸/落 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | 左侧肩线与大臂根部变形器 | `-1` 卸力落肩（叹气/失落），`+1` 紧张耸肩（惊讶/慌张） |
| `ParamShoulderR` | 右肩独立耸/落 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | 右侧肩线与大臂根部变形器 | 同上；左右可略微错峰增强自然感 |

---

### 3.3 眼部、眉部与口部参数

> **内置分组绑定要求**：`.model3.json` 的 `Groups` 必须注册 `EyeBlink`（包含 `ParamEyeLOpen`、`ParamEyeROpen`）和 `LipSync`（包含 `ParamMouthOpenY`）。

| 参数 ID | 中文名 | Min | Default | Max | 关键帧点数 | 驱动部件 / 变形器 | 备注与极性说明 |
|---|---|---|---|---|---|---|---|
| `ParamEyeLOpen` | 左眼睁闭 | `0` | `1` | `1.3` | 4 (`0, 0.5, 1, 1.3`) | 左上/下睫毛、左眼白、左眼皮补画、左双眼皮线 | `0`=完全闭眼，`1`=默认自然睁眼，`1.3`=惊讶瞪大（超越标准 1.0 上限，供 `surprised` 表情使用） |
| `ParamEyeROpen` | 右眼睁闭 | `0` | `1` | `1.3` | 4 (`0, 0.5, 1, 1.3`) | 同左眼（镜像对称） | 睁闭曲线 `0.5` 处略偏下弧，保证眨眼自然不僵直 |
| `ParamEyeLSmile` | 左眼笑眼弧度 | `0` | `0` | `1` | 2 (`0, 1`) | 左下眼睑上弓、左闭眼弧线上弯为月牙 `^` | 与 `ParamEyeLOpen` 做 `2×2` 组合：`Open=0, Smile=1` 为弯月眯笑眼；`Open=1, Smile=1` 为柔和下睑笑卧蚕 |
| `ParamEyeRSmile` | 右眼笑眼弧度 | `0` | `0` | `1` | 2 (`0, 1`) | 同左眼（镜像对称） | 同上 |
| `ParamEyeBallX` | 眼球水平视线 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | 左右虹膜、主/次高光横向位移 | `-1` 看最左，`+1` 看最右；受 `Eye_White` 严格裁切，边界留白防死白 |
| `ParamEyeBallY` | 眼球垂直视线 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | 左右虹膜、主/次高光纵向位移 | `-1` 看下方，`+1` 看上方；与 `ParamEyeBallX` 做四角补正避免圆周四角露边 |
| `ParamEyeBallSize` | 瞳孔/虹膜缩放 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | 左右虹膜与瞳孔中心缩放变形器 | `-1` 轻微缩瞳（震惊/被叫破循环秘密），`+1` 微扩充盈光感（心动/泪光） |
| `ParamEyeHighlightSway` | 眼部高光微颤 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Eye_HighlightMain_L/R`、`Eye_HighlightSub_L/R` | 物理驱动轻微果冻摇曳，含泪时抖动系数可乘大 `1.6x` |
| `ParamBrowLY` | 左眉上下位移 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Brow_L` 上下移动 | `-1` 压低（认真/不满），`+1` 挑高（惊讶/微笑） |
| `ParamBrowRY` | 右眉上下位移 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Brow_R` 上下移动 | 可与左眉做不对称值表现 `confused`（困惑高低眉） |
| `ParamBrowLX` | 左眉左右聚散 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Brow_L` 水平位移 | `-1` 向眉心紧锁，`-` 用于皱眉/难过/认真，`+1` 舒展 |
| `ParamBrowRX` | 右眉左右聚散 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Brow_R` 水平位移 | `-1` 向眉心紧锁（统一内收极性方便双眉同值配置） |
| `ParamBrowLAngle` | 左眉倾斜角度 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Brow_L` 旋转变形器 | `-1` 眉尾下垂（八字眉：委屈/难过/害羞），`+1` 眉尾上扬（倒八字：不满/认真） |
| `ParamBrowRAngle` | 右眉倾斜角度 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Brow_R` 旋转变形器 | 同左眉极性定义（`-1` 八字眉，`+1` 倒八字），确保表情文件直观一致 |
| `ParamBrowLForm` | 左眉弯曲形变 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Brow_L` 曲线弯曲 | `-1` 眉峰微折（愁苦/紧绷），`0` 自然微弧，`+1` 柔和圆拱（开朗微笑） |
| `ParamBrowRForm` | 右眉弯曲形变 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Brow_R` 曲线弯曲 | 同上 |
| `ParamMouthForm` | 嘴角形态（笑/愁） | `-1` | `0` | `1` | 5 (`-1, -0.5, 0, 0.5, 1`) | 上下唇线弧度、口腔形状、上齿露出度 | `-1` 抿嘴下弯（难过/鼓嘴不满），`-0.5` 轻微忐忑，`0` 平静自然，`+0.5` 浅浅温柔笑，`+1` 灿烂张扬大笑 |
| `ParamMouthOpenY` | 嘴部张合度 | `0` | `0` | `1` | 4 (`0, 0.25, 0.6, 1`) | `Mouth_LipTop/Bottom`、`Mouth_Inside`、`Teeth`、`Tongue` | `0` 闭合，`0.25` 轻声说话微张，`0.6` 正常说话，`1.0` 大笑/惊讶张口；与 `ParamMouthForm` 做多点组合精修防裂口 |

---

### 3.4 特殊情绪与氛围参数

| 参数 ID | 中文名 | Min | Default | Max | 关键帧点数 | 驱动部件 / 变形器 | 备注与极性说明 |
|---|---|---|---|---|---|---|---|
| `ParamCheek` | 脸颊泛红（害羞） | `0` | `0` | `1` | 3 (`0, 0.5, 1`) | `Face_Cheek_L`、`Face_Cheek_R` 不透明度与微扩张 | `0` 隐藏，`0.4~0.6` 微醺轻红（微笑/含泪），`0.8~1.0` 明显害羞通红+淡斜线显出（`shy`/`flustered`） |
| `ParamTear` | 眼眶含泪 | `0` | `0` | `1` | 3 (`0, 0.5, 1`) | `FX_Tear_Pool_L/R` 透明度 + 瞳孔次高光亮度提升 | `0` 无泪，`0.5` 眼眶微微湿润，`1.0` 蓄满晶莹泪光（`sad`/`tear_smile`） |
| `ParamTearFall` | 泪珠滑落进度 | `0` | `0` | `1` | 4 (`0, 0.2, 0.7, 1`) | `FX_Tear_Drop_L/R` 沿脸颊下移路径与渐显渐隐 | `0` 隐藏于眼角，`0.2` 凝成泪珠溢眼眶，`0.7` 滑过颧骨，`1.0` 滑至下颌淡出（仅 `tear_smile` 动作或真相线高潮动画驱动） |
| `ParamShadow` | 面部额头阴暗阴影 | `0` | `0` | `1` | 3 (`0, 0.5, 1`) | `FX_Shadow_Forehead` 不透明度与向下覆展 | `0` 明亮透彻，`0.4` 轻微低落沉思（`serious`/`sad`），`0.85` 强烈阴影压迫感（`flustered` 被戳破秘密 / `D4-TR` 坦白前一瞬） |
| `ParamSweat` | 紧张冷汗滴 | `0` | `0` | `1` | 3 (`0, 0.3, 1`) | `FX_Sweat_R` 显现并轻微下滑 18px | `0` 隐藏，`0.3` 刚冒出，`1.0` 完整冷汗（`flustered`/`awkward_smile` 专用） |

---

### 3.5 手臂、手型与道具切换参数

| 参数 ID | 中文名 | Min | Default | Max | 关键帧点数 | 驱动部件 / 变形器 | 备注与极性说明 |
|---|---|---|---|---|---|---|---|
| `ParamArmLA` | 左大臂前后/上下摆动 | `-10` | `0` | `10` | 3 (`-10, 0, 10`) | 左肩旋转轴（控制左大臂） | `-10` 自然向后/下沉，`0` 默认垂放，`+10` 向前抬起（配合撑伞/递物/举相机） |
| `ParamArmRA` | 右大臂前后/上下摆动 | `-10` | `0` | `10` | 3 (`-10, 0, 10`) | 右肩旋转轴（控制右大臂） | `-10` 向后微收，`0` 默认垂放，`+10` 高抬（挥手/举相机/递物） |
| `ParamArmLB` | 左前臂肘部弯折 | `-10` | `0` | `10` | 3 (`-10, 0, 10`) | 左肘旋转轴（控制左前臂与手部） | `-10` 伸直，`0` 微曲自然态，`+10` 向胸口/面部弯折贴近 |
| `ParamArmRB` | 右前臂肘部弯折 | `-10` | `0` | `10` | 3 (`-10, 0, 10`) | 右肘旋转轴（控制右前臂与手部） | 同上；挥手时由 `ParamArmRA=+8` 与 `ParamArmRB=+6` 托起 |
| `ParamHandPoseL` | 左手姿态切换槽 | `0` | `0` | `7` | 8 离散点 (`0..7`) | 驱动 `pose3.json` 互斥组及左手各姿态层不透明度 | `0`自然 / `1`绞手指 / `2`举相机 / `3`按快门 / `4`递物 / `5`手机打字 / `6`撑伞(仅full) / `7`预留。**切态曲线用 Stepped 或 0.15s 快速线性过渡** |
| `ParamHandPoseR` | 右手姿态切换槽 | `0` | `0` | `7` | 8 离散点 (`0..7`) | 驱动 `pose3.json` 互斥组及右手各姿态层不透明度 | `0`自然 / `1`绞手指 / `2`举相机 / `3`按快门 / `4`递物 / `5`手机打字 / `6`自由待机(撑伞时单手配合) / `7`挥手告别 |
| `ParamFingersTwine` | 手指绞动循环相位 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Hand_FingersTwine` 内部左右拇指互搓与指节轻捏变形 | 仅在 `HandPose=1` 时有效，配合 `hesitate_fingers` 循环做不安的细微摩挲 |
| `ParamHandCamera` | 举起相机进度 | `0` | `0` | `1` | 3 (`0, 0.5, 1`) | 双手持相机从胸前 (`0`) 抬升至右眼前取景位 (`1`) 的轨迹变形器 | `0` 垂挂在胸前，`0.5` 捧在胸口（`D4-AN4` 展示计数窗“1”高度），`1.0` 举至眼前准备拍摄；`>0.1` 时自动淡出胸前垂挂态 `Acc_CameraStrap_Front` |
| `ParamCameraShutter` | 按下快门键深度 | `0` | `0` | `1` | 2 (`0, 1`) | `Prop_Camera_ShutterBtn` 下移 8px + 右食指微弯下压 + 相机微震 3px | `camera_shoot` 核心参数；与 `ParamCameraFlash` 同步触发 |
| `ParamCameraFlash` | 相机闪光片亮度 | `0` | `0` | `1` | 2 (`0, 1`) | `Prop_Camera_FlashFX`（`Additive`）透明度 | 仅在按下快门后维持 `0.08s` 脉冲闪烁，呼应 `# fx:shutter_flash` |
| `ParamHandOver` | 双手递出前伸幅度 | `0` | `0` | `1` | 3 (`0, 0.5, 1`) | 递物双臂向前（向镜头）放大 1.08x 并前推微抬 | `0` 贴身抱持，`1` 温柔递至玩家面前（`hand_over`） |
| `ParamPropItem` | 递出/展示道具切换 | `0` | `0` | `2` | 3 离散点 (`0, 1, 2`) | 控制 `Prop_Camera_Body` 与 `Prop_Diary_Body` 在递物手上的切换显隐 | `0`=无道具，`1`=外婆的拍立得相机（D2 天台递给玩家取景），`2`=交换日记本（HE 隐藏结局递出最后一页） |
| `ParamPhone` | 持手机低头抬起度 | `0` | `0` | `1` | 2 (`0, 1`) | 手机层显现与双臂捧至胸前看屏位置 | `type_phone` 激活时设为 `1`，同步开启 `Prop_Phone_Screen` 柔和荧光映照下巴 |
| `ParamPhoneThumb` | 打字拇指点击动效 | `0` | `0` | `1` | 2 (`0, 1`) | `Hand_Phone_Thumb_R` 轻点屏幕位移与轻微弹性 | `type_phone` 循环中以不规则节奏（模拟打字又停顿删除）触发 |
| `ParamUmbrella` | 撑伞状态总开关（`full`） | `0` | `0` | `1` | 2 (`0, 1`) | `Prop_Umbrella_*` 整体显现 + 左手切至 `Hand_Umbrella_L` | 仅 `full` 模型生效；`0` 天台远景无伞，`1` 周四暴雨公交站撑伞 |
| `ParamUmbrellaSway` | 伞面与伞柄受风摇晃 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | 伞整体绕左掌心旋转 `±8°` + 伞面边缘弹性微变形 | 受 `physics3.json` 暴雨风力 + 动作曲线共同叠加驱动 |
| `ParamUmbrellaRain` | 伞面雨滴拍打高频微震 | `0` | `0` | `1` | 2 (`0, 1`) | `Prop_Umbrella_RainFX` 透明度闪烁 + 伞顶 2px 高频微弹 | 运行时由程序随暴雨随机雨滴触发脉冲 |
| `ParamWaveSway` | 挥手告别手腕摆动 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Hand_Wave_R` 绕手腕与前臂弧线左右挥动 `±22°` | `wave_goodbye` 专用，末端带轻微弹性过冲 |

---

### 3.6 物理输出参数全表

以下参数原则上**仅供 `physics3.json` 物理演算实时写入**，除特殊定格需求外，动作文件（`motion3.json`）不要直接写死其数值，以免与物理引擎冲突：

| 参数 ID | 中文名 | Min | Default | Max | 关键帧点数 | 驱动部件 | A / B 表现差异说明 |
|---|---|---|---|---|---|---|---|
| `ParamHairFront` | 前发刘海主摆动 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Hair_Front_Center`、`Hair_Front_L/R` 主体左右弯曲 | A 幅度紧凑利落；B 弧度更绵柔 |
| `ParamHairFrontSub` | 前发发梢二级飘动 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Hair_Front_Sub_L/R`、刘海末梢精细 S 形波形 | 反应慢于主摆动 1 拍，形成飘逸滞后 |
| `ParamAhoge` | 呆毛弹跳摇晃 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Hair_Ahoge` 根部旋转与尖端弹性弯曲 | 惊讶后仰或大笑时呈现俏皮弹跳 |
| `ParamHairSide` | 侧发/鬓角主摆动 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Hair_Side_L/R` 左右摆动与前倾跟随 | A 短鬓角幅度小；B 锁骨长侧发摆动柔美 |
| `ParamHairSideSub` | 侧发发尾滞后摆动 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | 侧发下 1/3 尾端波浪变形（主要供 B 使用，A 做轻微联动） | 增强海风拂过脸颊的层次感 |
| `ParamHairBack` | 后发主体主摆动 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Hair_Back_Center`、`Hair_Back_L/R` 大体量左右摇曳 | A 仅发尾轻摇；B 中长发大幅海风飘动 |
| `ParamHairBackSub` | 后发发尾风吹波浪 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | 后发底部 `40%` 区域波浪翻飞（天台黄昏核心看点） | 在 `rooftop` 强海风下呈现“晚风吹起发梢”标志画面 |
| `ParamRibbonOrTie` | 领带 / 领结摆动 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Acc_RibbonOrTie_Tail` 左右摇晃与前翻 | A 为单条长领带钟摆；B 为蝴蝶结双飘带轻扬 |
| `ParamClothSway` | 上衣下摆 / 褶皱风动 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Cloth_Hem_Front`、马甲侧摆、衬衫袖口微鼓 | 随呼吸、转身及户外海风轻鼓 |
| `ParamSkirtOrHem` | 下装百褶裙 / 裤脚风动（`full`） | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Cloth_Bottom_Main`（B 百褶裙前/左/右片；A 长裤裤脚微吹） | 仅 `full` 模型生效；B 裙摆偏置限幅防走光，仅轻度优雅飘扬 |
| `ParamCameraStrap` | 胸前相机挂绳与垂挂机身摆动 | `-1` | `0` | `1` | 3 (`-1, 0, 1`) | `Acc_CameraStrap_Front` 绕颈挂点做厚重惯性钟摆 | 机身偏重，反应慢、惯性大，转身走路时质感极强 |

---

### 3.7 多参数组合与四角补正清单

为保证模型在任意头部角度与情绪叠加下不裂图、不穿帮，以下 **6 组参数组合**必须手工制作四角补正（Synthesize Corners 后人工微调）：

1. `ParamAngleX × ParamAngleY`（9 点：头部核心立体透视）
2. `ParamEyeLOpen × ParamEyeLSmile` 与 `ParamEyeROpen × ParamEyeRSmile`（各 4~6 点：确保“半眯笑眼”和“大睁笑卧蚕”弧线完美）
3. `ParamEyeBallX × ParamEyeBallY`（9 点：防止斜上方/斜下方看人时虹膜圆周边缘裁切漏缝）
4. `ParamMouthForm × ParamMouthOpenY`（至少 9 点：`-1/0/+1 × 0/0.5/1`，防止委屈说话或大笑时唇角扭曲）
5. `ParamBrowLY × ParamBrowLAngle` 与 `ParamBrowRY × ParamBrowRAngle`（防止皱眉压低时撞进上眼睫毛）
6. `ParamHairBack × ParamHairBackSub`（仅限 B 版后发尾：确保强风单向偏吹时外展自然不重叠折叠）

---

## 4. 物理演算分组规格（physics3.json）

### 4.1 物理引擎全局参数

- **模拟基准帧率**：`FPS = 60`（写入 `physics3.json` `Meta.Fps`；运行时 `pixi-live2d-display` 根据真实 `deltaTime` 做稳定子步积分，避免 120Hz 高刷屏下物理变快或移动端 30fps 下发散）。
- **归一化映射（Normalization）**：
  - Position 输入归一化：`Min = -10, Default = 0, Max = 10`
  - Angle 输入归一化：`Min = -10, Default = 0, Max = 10`
- **默认重力方向**：`Gravity = (0, -1)`（垂直向下）；默认室内静态风力 `Wind = (0, 0)`。

### 4.2 物理分组详表（含江屿 A / B 调校参数）

下表可直接照抄录入 Cubism Physics Settings 面板（阻尼 `Damping` 取 Cubism 常用稳定区间，加速系数 `Acceleration` 与 Reaction Time / Delay / Mobility 配套调优）：

| 组序号 | PhysicsGroup ID | 名称 | 输入源（Parameter / Type / Weight） | 输出参数与 Scale | 钟摆节数 (Vertices) | 各节长度 (Length) | 反应时间 (ReactionTime) | 延迟 / 滞后 (Delay) | 移动性 (Mobility) | 阻尼 (Damping) / 加速度 (Accel) 参考 | 降级裁剪优先级 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| G01 | `Phys_HairFront` | 前发主束 | `AngleX` (Pos, 60%)<br>`AngleZ` (Ang, 40%)<br>`BodyAngleX` (Pos, 20%) | 节1→`ParamHairFront` (Scale `18`)<br>节2→`ParamHairFrontSub` (Scale `24`) | 2 节 | A: `12, 10`<br>B: `15, 13` | A: `0.65s`<br>B: `0.80s` | `0.15, 0.25` | `0.90, 0.95` | 阻尼 `0.85`<br>加速度 `1.15` | **P3（最后保留）** |
| G02 | `Phys_Ahoge` | 头顶呆毛 | `AngleY` (Pos, 45%)<br>`AngleZ` (Ang, 55%)<br>`Breath` (Pos, 15%) | 节1→`ParamAhoge` (Scale `28`) | 1 节（高弹性） | A/B: `9` | `0.45s` | `0.10` | `1.00` | 阻尼 `0.72`（略轻快回弹）<br>加速度 `1.45` | P1（中/低画质可裁） |
| G03 | `Phys_HairSide` | 左右侧发/鬓角 | `AngleX` (Pos, 50%)<br>`AngleZ` (Ang, 65%)<br>`BodyAngleZ` (Ang, 25%) | 节1→`ParamHairSide` (Scale A:`15` / B:`22`)<br>节2→`ParamHairSideSub` (Scale A:`12` / B:`26`) | A: 1 节<br>B: 2 节 | A: `11`<br>B: `16, 15` | A: `0.70s`<br>B: `0.95s` | `0.20, 0.35` | `0.88, 0.95` | 阻尼 `0.84`<br>加速度 `1.10` | P2（低画质可裁） |
| G04 | `Phys_HairBack` | 后发主体 | `AngleX` (Pos, 40%)<br>`AngleZ` (Ang, 55%)<br>`BodyAngleX` (Pos, 35%)<br>`BodyAngleZ` (Ang, 30%) | 节1→`ParamHairBack` (Scale A:`14` / B:`24`)<br>节2→`ParamHairBackSub` (Scale A:`10` / B:`30`) | A: 1 节<br>B: 3 节（取第2、3节输出） | A: `12`<br>B: `18, 16, 14` | A: `0.75s`<br>B: `1.15s` | `0.22, 0.35, 0.48` | `0.85, 0.92, 0.98` | 阻尼 A:`0.88` / B:`0.82`<br>加速度 A:`1.05` / B:`1.20` | **P3（低画质仅留1节）** |
| G05 | `Phys_RibbonOrTie` | 领带 / 领结 | `BodyAngleX` (Pos, 45%)<br>`BodyAngleZ` (Ang, 65%)<br>`Breath` (Pos, 25%) | 节1→`ParamRibbonOrTie` (Scale A:`20` / B:`25`) | A: 2 节（垂坠感）<br>B: 1 节（轻飘感） | A: `16, 12`<br>B: `11` | A: `0.95s`<br>B: `0.70s` | `0.25, 0.40` | `0.85` | 阻尼 A:`0.86` / B:`0.80`<br>加速度 A:`1.00` / B:`1.25` | P1 |
| G06 | `Phys_ClothSway` | 上衣衣摆/裙摆 | `BodyAngleX` (Pos, 40%)<br>`BodyAngleZ` (Ang, 50%)<br>`Breath` (Pos, 20%) | 节1→`ParamClothSway` (Scale `18`)<br>节2(`full`)→`ParamSkirtOrHem` (Scale A:`10` / B:`26`) | `half`: 1 节<br>`full`: 2 节 | `15, 18` | `1.05s` | `0.28, 0.42` | `0.82, 0.90` | 阻尼 `0.88`（防风大翻裙穿帮）<br>加速度 `1.05` | P1（`full` 天台优先保留） |
| G07 | `Phys_CameraStrap` | 胸前拍立得挂绳 | `BodyAngleX` (Pos, 55%)<br>`BodyAngleY` (Pos, 20%)<br>`BodyAngleZ` (Ang, 70%) | 节1→`ParamCameraStrap` (Scale `16`) | 2 节（大质量钟摆） | `20, 14` | `1.35s`（重物低频） | `0.38, 0.52` | `0.78` | 阻尼 `0.91`（沉稳收束，绝不乱甩）<br>加速度 `0.90` | P0（最先可裁） |
| G08 | `Phys_Umbrella` | 伞面微晃（仅 `full`） | `BodyAngleZ` (Ang, 40%)<br>`ArmLA` (Pos, 35%)<br>`UmbrellaSway` (Ang, 50%) | 节1→`ParamUmbrellaSway` 叠加输出 (Scale `16`) | 1 节 | `22` | `1.20s` | `0.30` | `0.80` | 阻尼 `0.90`<br>加速度 `0.95` | 仅暴雨场景启用（必留） |
| G09 | `Phys_EyeHighlight` | 眼球高光微颤 | `EyeBallX` (Pos, 45%)<br>`EyeBallY` (Pos, 45%)<br>`AngleZ` (Ang, 20%) | 节1→`ParamEyeHighlightSway` (Scale `22`) | 1 节 | `6` | `0.35s` | `0.08` | `0.95` | 阻尼 `0.70`<br>加速度 `1.40` | P0（中/低画质可裁） |

> **物理稳定性硬规则**：所有物理组在模型原地静止 3 秒后，摆动残余振幅必须收敛至 `< 0.01`，严禁出现自激振荡或持续抽搐。

---

### 4.3 场景风力与环境外力注入接口

Live2D Cubism Core 的 `CubismPhysics` 原生支持在每帧 `evaluate(model, deltaTime)` 前通过 `setOptions({ gravity, wind })` 动态注入外部风向量 `(windX, windY)`。本项目前端封装 `PhysicsWindController`，在“海边小城”的开放场景（尤其是天台正午/黄昏、暴雨公交站）中注入具备**基础风向 + 低频海风涌动 + 随机阵风（Gust）**的三段式风力向量，极大增强“晚风”的核心主题沉浸感。

#### 风力计算公式

$$W_x(t) = W_{\text{base},x} + A_{\text{wave}} \cdot \sin\left(\frac{2\pi t}{T_{\text{wave}}}\right) + A_{\text{gust}} \cdot \text{smoothstep}(\text{noise1D}(0.35 t)) \cdot M_{\text{silence}}$$

$$W_y(t) = W_{\text{base},y} + 0.25 \cdot A_{\text{wave}} \cdot \cos\left(\frac{2\pi t}{T_{\text{wave}} \cdot 1.3}\right)$$

其中：
- $W_{\text{base},x}$：场景基础风力（正值吹向屏幕右侧，负值吹向左侧；青川高中海风统一规定**从屏幕左吹向右，即正值**，与落日逆光方向协调）。
- $A_{\text{wave}}$ 与 $T_{\text{wave}}$：缓慢呼吸般的周期风振幅与周期（秒）。
- $A_{\text{gust}}$：阵风脉冲振幅，由一维平滑噪声驱动，产生“一阵晚风忽然吹过”的自然感。
- $M_{\text{silence}}$：沉默倒计时放大系数——普通对话时为 `1.0`，进入关键沉默倒计时（如 `D2-K2`、`D4-K5`、`D5-K8`）期间在 2 秒内平滑升至 **`1.35`**，配合 BGM 淡出与环境风声增强，让角色发丝和衣角随静默中的晚风轻拂。

#### 全场景风力配置表（对应设计圣经 10.5 全部背景）

| 场景背景 ID (`bg`) | 时段 (`time`) | $W_{\text{base},x}$ | $W_{\text{base},y}$ | $A_{\text{wave}}$ | $T_{\text{wave}}$ (s) | $A_{\text{gust}}$ | 说明 |
|---|---|---|---|---|---|---|---|
| `bedroom` / `library` / `library_seat7` / `activity_room` / `konbini` / `milktea` / `stationery` / `canteen_shop` / `auditorium` | 任意室内 | `0.00` | `0.00` | `0.03` | `6.0` | `0.00` | 室内极微弱空调/空气感，肉眼几乎不可察觉但防死板 |
| `studio_room` | `morning` / `cloudy` | `0.08` | `0.00` | `0.06` | `4.8` | `0.05` | 教室开窗微风（配合 `idle_window` 窗帘吹动） |
| `corridor` | `day` / `dusk` | `0.15` | `0.00` | `0.10` | `4.2` | `0.12` | 走廊穿堂风，黄昏微增 `1.2x` |
| `rooftop` | `noon` | `0.28` | `0.04` | `0.18` | `3.8` | `0.22` | 正午天台和煦海风，前发与领饰轻扬 |
| `rooftop` | `dusk` | **`0.48`** | `0.08` | **`0.25`** | `3.2` | **`0.35`** | **终章黄昏强晚风**；`D5-K8` 12 秒沉默期间阵风叠加至最高约 `1.05`（前端硬限幅 `≤ 1.2` 防头发拉扯穿透） |
| `busstop` | `rain` | **`-0.55`** | `-0.12` | `0.22` | `2.4` | **`0.42`** | **周四暴雨斜风雨**（风从右向左斜吹压伞面），`W_y` 为负模拟大雨下压沉重感；同步向 `ParamUmbrellaRain` 注入高频雨滴抖动 |
| `station` | `morning` | `0.22` | `0.02` | `0.15` | `4.0` | `0.18` | 周六清晨车站站台轻风，伴随远处列车过站时瞬时阵风 `+0.45`（持续 1.8s） |

#### 前端风力控制接口定义（TypeScript）

```typescript
export interface WindProfile {
  baseX: number;        // 建议范围 [-0.8, 0.8]
  baseY: number;        // 建议范围 [-0.2, 0.2]
  waveAmp: number;      // 周期波振幅
  wavePeriod: number;   // 周期（秒）
  gustAmp: number;      // 阵风峰值
  rainTapRate?: number; // 仅暴雨场景：每秒雨滴砸伞脉冲频率（默认 8 Hz）
}

export class PhysicsWindController {
  private current: WindProfile;
  private target: WindProfile;
  private silenceBoost = 1.0; // 平滑插值至 1.0 或 1.35
  private reducedMotion = false; // 设置项“减少动态效果”开启时强制缩减至 25%

  /** 切场景时平滑过渡风力配置（默认 1.2s） */
  public setSceneWind(bgId: string, time?: string, transitionSec = 1.2): void;

  /** 沉默倒计时开启/结束时切换晚风增幅 */
  public setSilenceBoost(active: boolean): void;

  /** 每帧调用：计算风力并写入 CubismPhysics */
  public applyToModel(internalModel: any, elapsedSec: number, dt: number): void {
    const scale = this.reducedMotion ? 0.25 : 1.0;
    const rawX = (this.current.baseX + this.sampleWave(elapsedSec) + this.sampleGust(elapsedSec) * this.silenceBoost) * scale;
    const clampedX = Math.max(-1.2, Math.min(1.2, rawX));
    const clampedY = Math.max(-0.3, Math.min(0.3, this.current.baseY * scale));
    internalModel.physics?.setOptions({
      gravity: { x: 0, y: -1 },
      wind: { x: clampedX, y: clampedY },
    });
  }
}
```

---

## 5. 表情文件（exp3.json）完整数值表

### 5.1 表情混合模式与运行时共存准则

Cubism 4 `exp3.json` 支持三种参数混合模式，本项目对每种模式的用途作出硬性约定，防止表情与自动眨眼（Blink）、口型同步（LipSync）及动作轨道发生冲突：

| Blend 模式 | 数学公式 | 本项目适用范围 |
|---|---|---|
| `Overwrite` | $P' = \text{lerp}(P, V_{\text{target}}, w)$ | 眉毛姿态（`ParamBrow*`）、嘴角情绪（`ParamMouthForm`）、笑眼弧度（`ParamEye*Smile`）、情绪特效（`ParamCheek`/`Tear`/`Shadow`/`Sweat`）、瞳孔缩放（`ParamEyeBallSize`）。保证跨表情快速切换时不发生数值累加爆炸。 |
| `Multiply` | $P' = P \times \text{lerp}(1, V_{\text{target}}, w)$ | **睁闭眼系数（`ParamEyeLOpen`/`ROpen`）首选**。当表情需要微眯（`0.85`）或瞪大（`1.20`）时，用 `Multiply` 可使 Track 4 自动眨眼（将基准值压到 `0`）依然平滑闭合，绝不锁死眨眼。 |
| `Add` | $P' = \text{clamp}(P + V_{\text{target}} \cdot w, \text{min}, \text{max})$ | **嘴部基础微张（`ParamMouthOpenY`）与视线微偏置专用**。让说话音口型同步可在微张基准上自然叠加，避免说话时嘴被表情强行锁死在固定开口度。 |

> **全局防呆规则**：
> 1. 所有 `.exp3.json` **严禁写入 `ParamAngleX/Y/Z`、`ParamBodyAngle*`、`ParamArm*`、`ParamHandPose*`**（头部/肢体姿态统一由动作轨道控制，防止表情切换时人物头部突然弹回正中）。
> 2. 表情文件由 Ink 标签 `# exp:<id>` 触发，始终驻留在 Track 3（表情层），直到下一条 `# exp:` 覆写或章节切换重置为 `calm`。

---

### 5.2 江屿全部 11 个表情逐项数值表（对齐设计圣经 10.2）

#### 1. `calm`（平静）
- **默认基准表情**：日常对话、图书馆初遇、沉静倾听。
- **淡入 / 淡出**：`FadeIn = 250 ms` / `FadeOut = 250 ms`
- **眨眼抑制**：否（正常 2.5~6.0s 眨眼）

| 参数 ID | Blend 模式 | 目标值 (Value) | 说明 |
|---|---|---|---|
| `ParamEyeLOpen` / `ParamEyeROpen` | `Multiply` | `1.00` / `1.00` | 自然清澈睁眼 |
| `ParamEyeLSmile` / `ParamEyeRSmile` | `Overwrite` | `0.00` / `0.00` | 无明显笑卧蚕 |
| `ParamEyeBallSize` | `Overwrite` | `0.00` | 标准瞳孔 |
| `ParamBrowLY` / `ParamBrowRY` | `Overwrite` | `0.00` / `0.00` | 眉位舒展居中 |
| `ParamBrowLX` / `ParamBrowRX` | `Overwrite` | `0.00` / `0.00` | 眉心放松 |
| `ParamBrowLAngle` / `ParamBrowRAngle` | `Overwrite` | `-0.05` / `-0.05` | 极微弱温柔弧度（贴合江屿柔和内敛气质） |
| `ParamBrowLForm` / `ParamBrowRForm` | `Overwrite` | `0.00` / `0.00` | 自然直弧 |
| `ParamMouthForm` | `Overwrite` | `0.05` | 嘴角极微上扬，不冷漠也不过度热情 |
| `ParamMouthOpenY` | `Add` | `0.00` | 闭口 |
| `ParamCheek` / `ParamTear` / `ParamShadow` / `ParamSweat` | `Overwrite` | `0` / `0` / `0` / `0` | 全部情绪贴片清空 |

#### 2. `smile`（微笑）
- **触发场景**：情绪锚点 `tap` 共鸣成功、周二天台沉默后（`D2-K2`）、听到主角温柔回应。
- **淡入 / 淡出**：`FadeIn = 220 ms` / `FadeOut = 260 ms`
- **眨眼抑制**：否

| 参数 ID | Blend 模式 | 目标值 (Value) | 说明 |
|---|---|---|---|
| `ParamEyeLOpen` / `ParamEyeROpen` | `Multiply` | `0.90` / `0.90` | 眼神略柔缓微弯 |
| `ParamEyeLSmile` / `ParamEyeRSmile` | `Overwrite` | `0.55` / `0.55` | 柔和笑卧蚕，眼尾含笑 |
| `ParamEyeBallSize` | `Overwrite` | `0.10` | 瞳孔微扩增光感 |
| `ParamBrowLY` / `ParamBrowRY` | `Overwrite` | `0.25` / `0.25` | 眉头舒展微扬 |
| `ParamBrowLAngle` / `ParamBrowRAngle` | `Overwrite` | `-0.10` / `-0.10` | 温柔亲切眉角 |
| `ParamBrowLForm` / `ParamBrowRForm` | `Overwrite` | `0.40` / `0.40` | 眉形柔拱 |
| `ParamMouthForm` | `Overwrite` | `0.62` | 清晰温柔浅笑（不露齿或轻露微缝） |
| `ParamMouthOpenY` | `Add` | `0.00` | 闭口浅笑（说话时由 LipSync 驱动） |
| `ParamCheek` | `Overwrite` | `0.22` | 极淡暖红气色 |
| `ParamTear` / `ParamShadow` / `ParamSweat` | `Overwrite` | `0` / `0` / `0` | 关闭 |

#### 3. `laugh`（大笑）
- **触发场景**：`laugh_big`、被主角逗乐（`left` 玩笑完美命中轻松语境）、小满冷笑话段或便利店轻松时刻。
- **淡入 / 淡出**：`FadeIn = 180 ms` / `FadeOut = 280 ms`
- **眨眼抑制**：**完全抑制**（双眼闭合为弯月笑眼，自动眨眼冻结以免眨眼反向睁开）

| 参数 ID | Blend 模式 | 目标值 (Value) | 说明 |
|---|---|---|---|
| `ParamEyeLOpen` / `ParamEyeROpen` | `Overwrite` | `0.00` / `0.00` | 眯成弯月笑眼 |
| `ParamEyeLSmile` / `ParamEyeRSmile` | `Overwrite` | `1.00` / `1.00` | 满格月牙上弯弧度 |
| `ParamBrowLY` / `ParamBrowRY` | `Overwrite` | `0.55` / `0.55` | 眉飞色舞高挑 |
| `ParamBrowLAngle` / `ParamBrowRAngle` | `Overwrite` | `-0.15` / `-0.15` | 放松舒展 |
| `ParamBrowLForm` / `ParamBrowRForm` | `Overwrite` | `0.75` / `0.75` | 欢快圆拱 |
| `ParamMouthForm` | `Overwrite` | `1.00` | 最大灿烂笑弧，露出上齿 |
| `ParamMouthOpenY` | `Add` | `0.52` | 自然张口发笑基准值 |
| `ParamCheek` | `Overwrite` | `0.45` | 笑意泛红 |
| `ParamTear` / `ParamShadow` / `ParamSweat` | `Overwrite` | `0` / `0` / `0` | 关闭 |

#### 4. `shy`（害羞）
- **触发场景**：`right`（靠近）手势命中、`shy_down`、主角表达心动（如 `D1-K1` 迟疑选项「其实……有点开心」）、终章表白时刻。
- **淡入 / 淡出**：`FadeIn = 240 ms` / `FadeOut = 320 ms`
- **眨眼抑制**：**半抑制**（眨眼频率降为正常 `50%`，或配合 `shy_down` 压低眼睑时不频繁眨动）

| 参数 ID | Blend 模式 | 目标值 (Value) | 说明 |
|---|---|---|---|
| `ParamEyeLOpen` / `ParamEyeROpen` | `Multiply` | `0.78` / `0.78` | 羞涩半垂眼睑 |
| `ParamEyeLSmile` / `ParamEyeRSmile` | `Overwrite` | `0.25` / `0.25` | 带一点局促暖意 |
| `ParamEyeBallSize` | `Overwrite` | `0.15` | 略显水润 |
| `ParamBrowLY` / `ParamBrowRY` | `Overwrite` | `0.18` / `0.18` | 眉头微抬显无措 |
| `ParamBrowLX` / `ParamBrowRX` | `Overwrite` | `-0.20` / `-0.20` | 略内聚 |
| `ParamBrowLAngle` / `ParamBrowRAngle` | `Overwrite` | `-0.45` / `-0.45` | 轻柔八字眉 |
| `ParamBrowLForm` / `ParamBrowRForm` | `Overwrite` | `-0.25` / `-0.25` | 略微局促 |
| `ParamMouthForm` | `Overwrite` | `0.20` | 抿着嘴角克制笑意，或略微发窘 |
| `ParamMouthOpenY` | `Add` | `0.00` | 轻抿 |
| `ParamCheek` | `Overwrite` | **`0.88`** | 明显双颊泛红 + 手绘淡斜线 |
| `ParamTear` / `ParamShadow` / `ParamSweat` | `Overwrite` | `0` / `0` / `0` | 关闭 |

#### 5. `surprised`（惊讶）
- **触发场景**：`surprise_back`、周三便利店主角改写命运（`fateChoice=changed`）、被问中循环核心词（`D2-K2` 迟疑「你呢？你会吗？」）。
- **淡入 / 淡出**：`FadeIn = 100 ms`（瞬发惊愕）/ `FadeOut = 260 ms`
- **眨眼抑制**：淡入后前 `600ms` 抑制眨眼，突出愣住一瞬，随后恢复

| 参数 ID | Blend 模式 | 目标值 (Value) | 说明 |
|---|---|---|---|
| `ParamEyeLOpen` / `ParamEyeROpen` | `Multiply` | **`1.24`** / **`1.24`** | 明显睁大双眼 |
| `ParamEyeLSmile` / `ParamEyeRSmile` | `Overwrite` | `0.00` / `0.00` | 眼睑拉直 |
| `ParamEyeBallSize` | `Overwrite` | **`-0.55`** | 轻微缩瞳，增强“被戳中秘密”的冲击感 |
| `ParamBrowLY` / `ParamBrowRY` | `Overwrite` | `0.85` / `0.85` | 双眉骤挑 |
| `ParamBrowLX` / `ParamBrowRX` | `Overwrite` | `0.15` / `0.15` | 眉心略开 |
| `ParamBrowLAngle` / `ParamBrowRAngle` | `Overwrite` | `0.05` / `0.05` | 平直抬起 |
| `ParamBrowLForm` / `ParamBrowRForm` | `Overwrite` | `0.50` / `0.50` | 惊讶拱起 |
| `ParamMouthForm` | `Overwrite` | `-0.18` | 小圆口 / 失语微张型 |
| `ParamMouthOpenY` | `Add` | `0.28` | 惊愕微张嘴 |
| `ParamCheek` / `ParamTear` / `ParamShadow` / `ParamSweat` | `Overwrite` | `0` / `0` / `0` / `0` | 清空 |

#### 6. `sad`（难过）
- **触发场景**：谈起总是转学告别（`D3-AN3`）、暴雨公交站坦白前沉默、终章日常线提明天离开、被冷落或有害沉默后。
- **淡入 / 淡出**：`FadeIn = 350 ms`（沉缓过渡）/ `FadeOut = 350 ms`
- **眨眼抑制**：否（闭眼持续时间略延长 1.25x，营造沉重感）

| 参数 ID | Blend 模式 | 目标值 (Value) | 说明 |
|---|---|---|---|
| `ParamEyeLOpen` / `ParamEyeROpen` | `Multiply` | `0.72` / `0.72` | 眼神黯淡低垂 |
| `ParamEyeLSmile` / `ParamEyeRSmile` | `Overwrite` | `0.00` / `0.00` | 无笑意 |
| `ParamEyeBallSize` | `Overwrite` | `-0.10` | 略失焦感 |
| `ParamBrowLY` / `ParamBrowRY` | `Overwrite` | `-0.25` / `-0.25` | 眉压眼眶 |
| `ParamBrowLX` / `ParamBrowRX` | `Overwrite` | `-0.45` / `-0.45` | 眉心紧蹙 |
| `ParamBrowLAngle` / `ParamBrowRAngle` | `Overwrite` | `-0.82` / `-0.82` | 明显愁苦八字眉 |
| `ParamBrowLForm` / `ParamBrowRForm` | `Overwrite` | `-0.65` / `-0.65` | 眉峰悲伤弯折 |
| `ParamMouthForm` | `Overwrite` | `-0.72` | 嘴角下垂紧抿 |
| `ParamMouthOpenY` | `Add` | `0.00` | 沉默紧闭 |
| `ParamCheek` | `Overwrite` | `0.00` | 无红晕 |
| `ParamTear` | `Overwrite` | `0.38` | 眼眶轻微泛红湿润（不落泪） |
| `ParamShadow` | `Overwrite` | `0.48` | 额头落下一层淡淡晚空紫阴影 |
| `ParamSweat` | `Overwrite` | `0.00` | 无 |

#### 7. `tear_smile`（含泪微笑）
- **触发场景**：周四公交站真相线坦白循环（`D4-TR`）、周五终章天台真结局/隐藏结局高潮时刻。**本作最核心的情感名场面表情**。
- **淡入 / 淡出**：`FadeIn = 420 ms` / `FadeOut = 400 ms`
- **眨眼抑制**：半抑制（每次眨眼时由物理/动画触发泪光闪烁；动作 `tear_smile` 播放期间由动作曲线控制一次缓慢轻眨后落泪）

| 参数 ID | Blend 模式 | 目标值 (Value) | 说明 |
|---|---|---|---|
| `ParamEyeLOpen` / `ParamEyeROpen` | `Multiply` | `0.84` / `0.84` | 眼眶微红柔和注视 |
| `ParamEyeLSmile` / `ParamEyeRSmile` | `Overwrite` | `0.68` / `0.68` | 眼尾带着释怀的温柔笑弧 |
| `ParamEyeBallSize` | `Overwrite` | `0.25` | 泪光折射让瞳孔清亮饱满 |
| `ParamBrowLY` / `ParamBrowRY` | `Overwrite` | `0.15` / `0.15` | 眉头轻抬带脆弱感 |
| `ParamBrowLX` / `ParamBrowRX` | `Overwrite` | `-0.35` / `-0.35` | 微微聚拢 |
| `ParamBrowLAngle` / `ParamBrowRAngle` | `Overwrite` | **`-0.75`** / **`-0.75`** | 标志性的“八字愁眉配温柔嘴角”反差感 |
| `ParamBrowLForm` / `ParamBrowRForm` | `Overwrite` | `-0.30` / `-0.30` | 略带酸楚弧度 |
| `ParamMouthForm` | `Overwrite` | **`0.68`** | 释怀且真挚的微笑 |
| `ParamMouthOpenY` | `Add` | `0.05` | 欲言又止微松唇 |
| `ParamCheek` | `Overwrite` | `0.52` | 眼下与双颊微微发红 |
| `ParamTear` | `Overwrite` | **`1.00`** | 眼眶蓄满晶莹泪光（泪珠滑落 `ParamTearFall` 由动作 `tear_smile` 控制） |
| `ParamShadow` | `Overwrite` | `0.00` | 阴影散尽，迎来释怀明亮感 |
| `ParamSweat` | `Overwrite` | `0.00` | 无 |

#### 8. `pout`（不满）
- **触发场景**：`D2-VF1` 取景框偷偷框住江屿拍下相册 #04「别拍我」、被小满过度起哄、或在不合时宜的玩笑后微嗔（非凶恶愤怒，而是克制可爱的微鼓嘴/轻皱眉）。
- **淡入 / 淡出**：`FadeIn = 180 ms` / `FadeOut = 240 ms`
- **眨眼抑制**：否

| 参数 ID | Blend 模式 | 目标值 (Value) | 说明 |
|---|---|---|---|
| `ParamEyeLOpen` / `ParamEyeROpen` | `Multiply` | `0.85` / `0.85` | 半眯轻瞪（带一点无奈） |
| `ParamEyeLSmile` / `ParamEyeRSmile` | `Overwrite` | `0.00` / `0.00` | 无笑眼 |
| `ParamBrowLY` / `ParamBrowRY` | `Overwrite` | `-0.35` / `-0.35` | 压低眉峰 |
| `ParamBrowLX` / `ParamBrowRX` | `Overwrite` | `-0.30` / `-0.30` | 眉心略收 |
| `ParamBrowLAngle` / `ParamBrowRAngle` | `Overwrite` | **`0.55`** / **`0.55`** | 轻度倒八字微嗔眉 |
| `ParamBrowLForm` / `ParamBrowRForm` | `Overwrite` | `-0.35` / `-0.35` | 轻微绷紧 |
| `ParamMouthForm` | `Overwrite` | **`-0.58`** | 轻微嘟嘴 / 嘴角下撇 |
| `ParamMouthOpenY` | `Add` | `0.00` | 抿嘴 |
| `ParamCheek` | `Overwrite` | `0.32` | 略带薄红（避免像真生气） |
| `ParamTear` / `ParamShadow` / `ParamSweat` | `Overwrite` | `0` / `0.12` / `0` | 极淡阴翳 |

#### 9. `serious`（认真）
- **触发场景**：周五终章独白（`D5-AN1`~`D5-AN5`）、周二天台问“如果一周可以重来”（`D2-K2`）、举起相机对焦瞬间。
- **淡入 / 淡出**：`FadeIn = 260 ms` / `FadeOut = 260 ms`
- **眨眼抑制**：否（眼神聚焦稳定，眨眼频率降为 `0.75x`）

| 参数 ID | Blend 模式 | 目标值 (Value) | 说明 |
|---|---|---|---|
| `ParamEyeLOpen` / `ParamEyeROpen` | `Multiply` | `0.88` / `0.88` | 眼神锐利专注 |
| `ParamEyeLSmile` / `ParamEyeRSmile` | `Overwrite` | `0.00` / `0.00` | 收敛笑意 |
| `ParamEyeBallSize` | `Overwrite` | `-0.08` | 目光笃定聚焦 |
| `ParamBrowLY` / `ParamBrowRY` | `Overwrite` | `-0.30` / `-0.30` | 眉压低显郑重 |
| `ParamBrowLX` / `ParamBrowRX` | `Overwrite` | `-0.35` / `-0.35` | 眉心微聚 |
| `ParamBrowLAngle` / `ParamBrowRAngle` | `Overwrite` | `0.28` / `0.28` | 坚定平直略微内压 |
| `ParamBrowLForm` / `ParamBrowRForm` | `Overwrite` | `-0.20` / `-0.20` | 沉稳线条 |
| `ParamMouthForm` | `Overwrite` | `-0.18` | 嘴唇平直微抿，庄重克制 |
| `ParamMouthOpenY` | `Add` | `0.00` | 闭合 |
| `ParamCheek` / `ParamTear` / `ParamSweat` | `Overwrite` | `0` / `0` / `0` | 关闭 |
| `ParamShadow` | `Overwrite` | `0.25` | 极轻微神情凝重感 |

#### 10. `confused`（困惑）
- **触发场景**：主角回应不合常规但非冒犯、思考（`think` 动作配套）、奇怪小满的发言或被突然叫住。
- **淡入 / 淡出**：`FadeIn = 220 ms` / `FadeOut = 240 ms`
- **眨眼抑制**：否

| 参数 ID | Blend 模式 | 目标值 (Value) | 说明 |
|---|---|---|---|
| `ParamEyeLOpen` / `ParamEyeROpen` | `Multiply` | `0.95` / `1.04` | 细微左右眼不对称增强思考感 |
| `ParamEyeLSmile` / `ParamEyeRSmile` | `Overwrite` | `0.00` / `0.00` | 无 |
| `ParamBrowLY` / `ParamBrowRY` | `Overwrite` | **`-0.15`** / **`0.42`** | **高低眉**（左眉略压、右眉微挑），标志性疑惑感 |
| `ParamBrowLX` / `ParamBrowRX` | `Overwrite` | `-0.20` / `0.00` | 左眉微向中靠 |
| `ParamBrowLAngle` / `ParamBrowRAngle` | `Overwrite` | `-0.20` / `0.22` | 非对称倾斜 |
| `ParamBrowLForm` / `ParamBrowRForm` | `Overwrite` | `-0.15` / `0.30` | 右眉弧起 |
| `ParamMouthForm` | `Overwrite` | `-0.22` | 微微撇嘴思索状 |
| `ParamMouthOpenY` | `Add` | `0.06` | 似要发问的微缝 |
| `ParamCheek` / `ParamTear` / `ParamShadow` / `ParamSweat` | `Overwrite` | `0` / `0` / `0` / `0` | 关闭 |

#### 11. `flustered`（慌张）
- **触发场景**：说漏嘴暗示循环后慌忙圆谎（`D3-AN1` 小满冷笑话“你每次都……”被追问）、`D2-K2` 被反问“你呢？你会吗？”、`awkward_smile` / 尴尬反应、`interrupted` 打断瞬间。
- **淡入 / 淡出**：`FadeIn = 120 ms`（瞬间破防）/ `FadeOut = 280 ms`
- **眨眼抑制**：否（反而在动作中配合快速双眨表现慌乱游移）

| 参数 ID | Blend 模式 | 目标值 (Value) | 说明 |
|---|---|---|---|
| `ParamEyeLOpen` / `ParamEyeROpen` | `Multiply` | `1.12` / `1.12` | 眼神略慌乱睁大 |
| `ParamEyeLSmile` / `ParamEyeRSmile` | `Overwrite` | `0.10` / `0.10` | 略僵硬的局促眼角 |
| `ParamEyeBallSize` | `Overwrite` | `-0.35` | 微微缩瞳显心虚 |
| `ParamBrowLY` / `ParamBrowRY` | `Overwrite` | `0.48` / `0.48` | 眉心高挑发慌 |
| `ParamBrowLX` / `ParamBrowRX` | `Overwrite` | `-0.30` / `-0.30` | 紧缩 |
| `ParamBrowLAngle` / `ParamBrowRAngle` | `Overwrite` | `-0.68` / `-0.68` | 窘迫八字眉 |
| `ParamBrowLForm` / `ParamBrowRForm` | `Overwrite` | `-0.45` / `-0.45` | 略颤抖紧绷感 |
| `ParamMouthForm` | `Overwrite` | `-0.35` | 僵住或结巴微张嘴型 |
| `ParamMouthOpenY` | `Add` | `0.18` | 慌忙解释的微开口 |
| `ParamCheek` | `Overwrite` | `0.62` | 脸颊发烫泛红 |
| `ParamTear` | `Overwrite` | `0.00` | 无 |
| `ParamShadow` | `Overwrite` | `0.22` | 额头浅阴翳 |
| `ParamSweat` | `Overwrite` | **`0.95`** | 太阳穴冷汗滴显现 |

#### 标准 `.exp3.json` 导出示例（以 `tear_smile.exp3.json` 为例）

```json
{
  "Type": "Live2D Expression",
  "FadeInTime": 0.42,
  "FadeOutTime": 0.40,
  "Parameters": [
    { "Id": "ParamEyeLOpen", "Value": 0.84, "Blend": "Multiply" },
    { "Id": "ParamEyeROpen", "Value": 0.84, "Blend": "Multiply" },
    { "Id": "ParamEyeLSmile", "Value": 0.68, "Blend": "Overwrite" },
    { "Id": "ParamEyeRSmile", "Value": 0.68, "Blend": "Overwrite" },
    { "Id": "ParamEyeBallSize", "Value": 0.25, "Blend": "Overwrite" },
    { "Id": "ParamBrowLY", "Value": 0.15, "Blend": "Overwrite" },
    { "Id": "ParamBrowRY", "Value": 0.15, "Blend": "Overwrite" },
    { "Id": "ParamBrowLX", "Value": -0.35, "Blend": "Overwrite" },
    { "Id": "ParamBrowRX", "Value": -0.35, "Blend": "Overwrite" },
    { "Id": "ParamBrowLAngle", "Value": -0.75, "Blend": "Overwrite" },
    { "Id": "ParamBrowRAngle", "Value": -0.75, "Blend": "Overwrite" },
    { "Id": "ParamBrowLForm", "Value": -0.30, "Blend": "Overwrite" },
    { "Id": "ParamBrowRForm", "Value": -0.30, "Blend": "Overwrite" },
    { "Id": "ParamMouthForm", "Value": 0.68, "Blend": "Overwrite" },
    { "Id": "ParamMouthOpenY", "Value": 0.05, "Blend": "Add" },
    { "Id": "ParamCheek", "Value": 0.52, "Blend": "Overwrite" },
    { "Id": "ParamTear", "Value": 1.00, "Blend": "Overwrite" },
    { "Id": "ParamShadow", "Value": 0.00, "Blend": "Overwrite" },
    { "Id": "ParamSweat", "Value": 0.00, "Blend": "Overwrite" }
  ]
}
```

---

## 6. 动作文件（motion3.json）完整规格表

### 6.1 动作工程规范与曲线约定

1. **文件命名与目录**：全部存放在 `shared/jiangyu/motions/<motion_id>.motion3.json`，共 **23 个动作**（设计圣经 10.3 原 21 个动作 + 新增 `nod`、`think`）。
2. **关于 `tear_smile` 重名防冲突约定**：设计圣经 10.2 存在表情 `tear_smile`，10.3 存在动作 `tear_smile`。两者位于独立文件夹（`expressions/tear_smile.exp3.json` 与 `motions/tear_smile.motion3.json`），在导演层与状态机中**严禁使用单一扁平字典索引**，必须严格分表管理（`expMap` 与 `motionMap`）。
3. **淡入淡出规范**：
   - 循环待机动作（Track 0）：`FadeInTime = 0.40s`，`FadeOutTime = 0.40s`。
   - 主表演动作（Track 1）：`FadeInTime = 0.25s`，`FadeOutTime = 0.30s`。
   - 情绪时机高优反应动作（Track 2）：`FadeInTime = 0.08s`（确保玩家手势输入到立绘产生可见反馈 **≤ 100ms**），`FadeOutTime = 0.25s`。
4. **UserData 回调事件**：Cubism 动作时间轴支持写入 `UserData` 字符串事件，用于将动画关键帧与 Tone.js 音效 / PixiJS 特效精确锁帧（例如 `camera_shoot` 在 `0.15s` 抛出 `sfx:shutter|fx:shutter_flash`）。

---

### 6.2 江屿全部 23 个动作总览矩阵

| # | Motion ID | 中文名 | 时长 (s) | 循环 | 优先级轨道 | 可打断性 | 结束回落状态 | 默认配合表情 | 典型触发场景 / 节点 |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `idle_breath` | 默认待机呼吸 | `4.0` | 是 | Track 0 (P1) | 随时可打断 | 持续循环 | 当前保持（默认 `calm`） | 全游戏默认待机 |
| 02 | `idle_window` | 靠窗望外待机 | `8.0` | 是 | Track 0 (P1) | 随时可打断 | 持续循环 | `calm` | 周一/周四 `studio_room` 靠窗位 |
| 03 | `look_at` | 转眸看向玩家 | `0.6` | 否 | Track 2 (P3) | 仅同级/高优打断 | 回落 Track 0（保持视线朝向 1.5s） | `smile` / 保持当前 | `tap` 共鸣成功、准备说重要台词 |
| 04 | `look_away` | 羞涩移开视线 | `0.6` | 否 | Track 2 (P3) | 仅同级/高优打断 | 回落 Track 0（维持偏视 1.2s 后缓回） | `shy` | `right` 靠近命中、沉默点被看穿 |
| 05 | `shy_down` | 害羞低头脸红 | `1.2` | 否 | Track 1/2 (P3) | 播放 >0.5s 后可打断 | 回落 Track 0（保留表情 `shy`） | `shy` | `right` 完美靠近、`D1-K1` 迟疑选项 |
| 06 | `surprise_back` | 惊讶后仰 | `0.8` | 否 | Track 2 (P3) | 播放 >0.35s 后可打断 | 回落 Track 0 | `surprised` / `flustered` | `D2-K2` 被反问、`D3-C04` 改写命运 |
| 07 | `laugh_soft` | 轻声温柔笑 | `1.5` | 否 | Track 1/2 (P2) | 随时可被 Track 2 打断 | 回落 Track 0 | `smile` | `left` 玩笑命中、日常温馨台词 |
| 08 | `laugh_big` | 开怀大笑 | `2.0` | 否 | Track 1 (P2) | 播放 >0.6s 后可打断 | 回落 Track 0（切 `smile`） | `laugh` | 被小满或主角彻底逗乐 |
| 09 | `hesitate_fingers` | 手指绞在一起 | `3.2` | 是 | Track 0/1 (P2) | 选项确认或锚点即刻打断 | 切回 `idle_breath`（手型切 `0`） | `serious` / `shy` | 沉默倒计时期间（`D2-K2`/`D3-K3`/`K4`/`D5-K8`） |
| 10 | `interrupted` | 欲言又止（被打断） | `0.7` | 否 | Track 2 (P4 最高) | **不可被打断**（前 0.5s 锁帧） | 回落 Track 0 | `flustered` / `confused` | 情绪时机 **`interrupt`（提前 >700ms 打断）** |
| 11 | `awkward_smile` | 勉强苦笑 | `1.0` | 否 | Track 2 (P3) | 播放 >0.4s 后可打断 | 回落 Track 0 | `flustered` | 情绪时机 **`wrongType`（手势类型不合适）** |
| 12 | `camera_raise` | 举起相机 | `1.0` | 否 | Track 1 (P2) | 仅 `camera_shoot` / Track 2 打断 | **尾帧保持（Hold Last Frame）**至拍摄或放下 | `serious` / `calm` | D2 天台、D4 公交站、D5 终章举相机 |
| 13 | `camera_shoot` | 按下快门 | `0.5` | 否 | Track 1 (P4 演出锁) | **不可被打断** | 回落 `camera_raise` 末态或放下回 Track 0 | `serious` / `smile` | 拍照演出、序章/终章快门 |
| 14 | `hand_over` | 双手递出物品 | `1.2` | 否 | Track 1 (P2) | 玩家接过或下一句切出 | **尾帧保持**至交互完成后回落 Track 0 | `calm` / `smile` | D2 天台递相机（`PropItem=1`）、HE 递日记（`PropItem=2`） |
| 15 | `type_phone` | 低头打字 | `3.0` | 是 | Track 0/1 (P2) | 收到消息或抬头动作即打断 | 回落 `idle_breath` | `calm` / `serious` | 教室/活动室低头看手机发消息 |
| 16 | `walk_in` | 入场走入 | `1.5` | 否 | Track 1 (P3) | 不可打断（可随快进跳帧） | 回落 Track 0 | `calm` | `# char:jiangyu ... in:walk` |
| 17 | `walk_out` | 转身离场 | `1.5` | 否 | Track 1 (P3) | 不可打断 | 隐藏模型并释放渲染 | 保持当前 | `# char_out:jiangyu`（离场演出） |
| 18 | `umbrella_hold` | 雨中撑伞待机（`full`） | `4.8` | 是 | Track 0 (P1) | 头部/右臂可被 Track 2 局部叠加 | 持续循环 | `calm` / `sad` | 周四暴雨公交站 `busstop` 全程 |
| 19 | `turn_back` | 转身回头 | `1.0` | 否 | Track 1 (P2) | 播放 >0.5s 后可打断 | 回落 Track 0 | `smile` / `surprised` | 走廊叫住江屿、车站临别回头 |
| 20 | `tear_smile` | 含泪微笑落泪演出 | `2.0` | 否 | Track 1 (P3 情感锁) | **前 1.4s 不可打断** | 回落 Track 0（保持 `exp:tear_smile`） | `tear_smile` | `D4-TR` 真相线坦白、TE 终章告白 |
| 21 | `wave_goodbye` | 挥手告别 | `1.5` | 否 | Track 1 (P2) | 播放 >0.8s 后可打断 | 回落 Track 0（手回自然态） | `smile` / `tear_smile` | 放学告别、TE/GE 车站送别 |
| 22 | `nod`（新增） | 柔和点头 | `0.8` | 否 | Track 2 (P3) | 播放 >0.35s 后可打断 | 回落 Track 0 | `smile` / 保持当前 | **`down`（倾听）手势命中**、肯定答复 |
| 23 | `think`（新增） | 微仰思索 | `1.1` | 否 | Track 2 (P3) | 播放 >0.45s 后可打断 | 回落 Track 0 | `confused` / `serious` | **`up`（追问）手势命中**、停顿回忆 |

---

### 6.3 逐动作关键帧时间轴详表（01 ~ 12）

> 表格说明：未列出的参数保持 `Default`（或沿用其他轨道值，不在该 `.motion3.json` 中写入曲线，以免覆盖表情层/物理层/手型层）。缓动类型对应 Cubism 贝塞尔控制点 presets。

#### 01. `idle_breath`（默认待机循环）
- **时长**：`4.0s` | **循环**：是（首尾值完全闭环，导数为 0） | **轨道**：Track 0 | **默认表情**：保持当前
- **表演要点**：江屿站姿安静内敛，身体重心有极微缓的左右摇移，肩背随深缓呼吸轻起伏；头角只做 ±2.5° 以内的极浅呼吸联动，留足空间给视线跟随和物理风动。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleX` | `BodyAngleY` | `BodyAngleZ` | `ArmLA` | `ArmRA` | `HandPoseL/R` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `-0.8` | `0.0` | `0.0` | `-0.6` | `0.0` | `0.0` | `0 / 0` | `EaseInOutSine` |
| `1.00` | `1.2` | `1.5` | `0.5` | `0.6` | `0.8` | `0.3` | `0.4` | `0.4` | `0 / 0` | `EaseInOutSine` |
| `2.00` | `0.0` | `0.2` | `1.0` | `0.0` | `0.0` | `0.7` | `0.0` | `0.0` | `0 / 0` | `EaseInOutSine` |
| `3.00` | `-1.2` | `-1.2` | `-0.3` | `-0.6` | `-0.6` | `-0.2` | `-0.3` | `-0.3` | `0 / 0` | `EaseInOutSine` |
| `4.00` | `0.0` | `0.0` | `-0.8` | `0.0` | `0.0` | `-0.6` | `0.0` | `0.0` | `0 / 0` | `EaseInOutSine` |

#### 02. `idle_window`（靠窗望外待机循环）
- **时长**：`8.0s` | **循环**：是 | **轨道**：Track 0 | **默认表情**：`calm`
- **表演要点**：在 `studio_room` 教室靠窗位使用。前半段温和望向窗外云影（屏幕左侧 `-X`），中段短暂微微回眸瞥一眼主角方向，再悠然转回窗外；配合 `studio_room` 微风吹动前发。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleX` | `BodyAngleZ` | `EyeBallX` | `EyeBallY` | `HandPoseL/R` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `-14.0` | `3.0` | `-2.5` | `-3.5` | `-1.0` | `-0.55` | `0.15` | `0 / 0` | `EaseInOutSine` |
| `2.60` | `-16.5` | `4.5` | `-3.2` | `-4.0` | `-1.2` | `-0.65` | `0.22` | `0 / 0` | `EaseInOutSine` |
| `3.80` | `-4.0` | `0.5` | `0.5` | `-1.2` | `0.4` | `0.05` | `0.00` | `0 / 0` | `EaseOutCubic`（轻柔回眸） |
| `5.20` | `-3.5` | `0.0` | `0.8` | `-1.0` | `0.5` | `0.08` | `0.00` | `0 / 0` | `Linear`（安静停留） |
| `6.60` | `-14.5` | `3.5` | `-2.8` | `-3.6` | `-1.1` | `-0.58` | `0.18` | `0 / 0` | `EaseInOutQuad` |
| `8.00` | `-14.0` | `3.0` | `-2.5` | `-3.5` | `-1.0` | `-0.55` | `0.15` | `0 / 0` | `EaseInOutSine` |

#### 03. `look_at`（看向玩家）
- **时长**：`0.6s` | **循环**：否 | **轨道**：Track 2 | **默认表情**：`smile` 或保持当前
- **表演要点**：玩家在锚点点击共鸣（`tap`）时的即时回应。眼球比头部快 `0.08s` 先定焦到玩家，头部随即温柔回正并轻微前倾，给玩家“真的听见了我”的亲密实感。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleY` | `EyeBallX` | `EyeBallY` | 缓动类型 |
|---|---|---|---|---|---|---|---|
| `0.00` | (从当前值淡入) | (当前) | (当前) | `0.0` | (当前) | (当前) | `EaseOutQuart` |
| `0.12` | `0.5` | `1.0` | `1.2` | `0.5` | `0.00` | `0.05` | `EaseOutCubic`（视线率先锁正） |
| `0.35` | `0.0` | `2.2` | `3.5` | `1.8` | `0.00` | `0.04` | `EaseOutBack`（柔和微歪头示好） |
| `0.60` | `0.0` | `1.5` | `2.5` | `1.2` | `0.00` | `0.02` | `EaseInOutSine` |

#### 04. `look_away`（移开视线）
- **时长**：`0.6s` | **循环**：否 | **轨道**：Track 2 | **默认表情**：`shy`
- **表演要点**：玩家触发 `right`（靠近）手势或沉默点被看透心思时触发。眼睛先慌张一瞥然后斜向右下移开，头随之偏转 `14°` 并略微低头躲避直视。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleX` | `EyeBallX` | `EyeBallY` | `Cheek` (Add) | 缓动类型 |
|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `0.0` | `0.0` | `0.00` | `0.00` | `0.00` | `EaseOutExpo` |
| `0.14` | `4.0` | `-2.0` | `-1.5` | `1.0` | **`0.72`** | **`-0.32`** | `0.15` | `EaseOutCubic`（目光快闪避） |
| `0.40` | **`15.0`** | **`-7.5`** | `-4.5` | `3.2` | `0.68` | `-0.38` | `0.35` | `EaseOutQuart` |
| `0.60` | `13.5` | `-6.5` | `-3.8` | `2.8` | `0.62` | `-0.35` | `0.30` | `EaseInOutSine` |

#### 05. `shy_down`（害羞低头 + 脸红渐显）
- **时长**：`1.2s` | **循环**：否 | **轨道**：Track 1 / Track 2 | **默认表情**：`shy`
- **表演要点**：情绪更深的害羞反应。先有 `0.15s` 轻微一怔（肩微耸、吸气），随即低头藏起半张脸、身体略微含胸缩肩、双颊红晕由 0.2 渐升至 0.95，目光偷偷向上回瞟一眼又垂下。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleY` | `ShoulderL/R` | `EyeBallX` | `EyeBallY` | `Cheek` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `0.0` | `0.0` | `0.0` | `0.00` | `0.00` | `0.20` | `EaseOutQuad` |
| `0.16` | `-2.0` | `2.5` | `-2.0` | `0.8` | `0.35` | `0.15` | `0.10` | `0.45` | `EaseOutCubic`（轻怔） |
| `0.55` | `8.0` | **`-18.0`** | `-6.5` | **`-4.2`** | `-0.20` | `0.45` | **`-0.55`** | **`0.90`** | `EaseInOutCubic`（深低头脸红） |
| `0.90` | `6.5` | `-16.5` | `-5.5` | `-3.8` | `-0.15` | `0.12` | `0.22` | `0.95` | `EaseOutSine`（偷偷抬眼瞄主角） |
| `1.20` | `7.5` | `-14.0` | `-4.8` | `-3.0` | `-0.10` | `0.35` | `-0.30` | `0.85` | `EaseInOutSine` |

#### 06. `surprise_back`（惊讶后仰）
- **时长**：`0.8s` | **循环**：否 | **轨道**：Track 2 | **默认表情**：`surprised` / `flustered`
- **表演要点**：被说中秘密（如周二“你呢？你会吗？”、周三改写命运）时的瞬发冲击动作。前 `0.16s` 爆发式微后仰 + 耸肩 + 抬头 + 瞳孔微缩，随后以带轻微过冲的弹性稳住呼吸。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleY` | `BodyAngleZ` | `ShoulderL/R` | `ArmLA/RA` | `EyeBallSize` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `0.0` | `0.0` | `0.0` | `0.00` | `0.0` | `0.00` | `EaseOutExpo` |
| `0.15` | `-3.5` | **`9.5`** | `-4.5` | **`5.8`** | `-2.5` | **`0.85`** | `2.2` | **`-0.65`** | `EaseOutQuint`（瞬间惊震后仰） |
| `0.36` | `-2.0` | `6.0` | `-2.8` | `3.6` | `-1.4` | `0.50` | `1.4` | `-0.45` | `EaseOutBack`（微回弹） |
| `0.60` | `-0.8` | `2.5` | `-1.0` | `1.4` | `-0.5` | `0.18` | `0.5` | `-0.20` | `EaseInOutQuad` |
| `0.80` | `0.0` | `1.0` | `0.0` | `0.5` | `0.0` | `0.00` | `0.0` | `0.00` | `EaseOutSine` |

#### 07. `laugh_soft`（轻笑）
- **时长**：`1.5s` | **循环**：否 | **轨道**：Track 1 / Track 2 | **默认表情**：`smile`
- **表演要点**：江屿克制温柔的轻笑（嘴角弯起、闭眼 0.35s 轻叹一口笑气、肩膀两下极轻微抖动，呼应人物内敛设定）。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleY` | `ShoulderL/R` | `EyeL/ROpen` | `EyeL/RSmile` | `MouthOpenY` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `0.0` | `0.0` | `0.0` | `1.00` | `0.30` | `0.00` | `EaseOutSine` |
| `0.28` | `3.0` | `-4.5` | `5.5` | `-1.2` | `0.25` | **`0.10`** | **`0.95`** | `0.18` | `EaseInOutQuad`（眯眼轻笑第一声） |
| `0.55` | `4.5` | `-2.0` | `7.0` | `-0.4` | `-0.10` | `0.15` | `0.90` | `0.10` | `EaseInOutSine` |
| `0.80` | `3.5` | `-4.0` | `6.2` | `-1.0` | `0.20` | `0.12` | `0.92` | `0.15` | `EaseInOutSine`（轻震第二声） |
| `1.15` | `1.5` | `0.5` | `3.0` | `0.2` | `0.00` | `0.85` | `0.62` | `0.04` | `EaseOutCubic`（缓睁眼含笑注视） |
| `1.50` | `0.0` | `0.0` | `1.5` | `0.0` | `0.0` | `1.00` | `0.55` | `0.00` | `EaseOutSine` |

#### 08. `laugh_big`（大笑）
- **时长**：`2.0s` | **循环**：否 | **轨道**：Track 1 | **默认表情**：`laugh`
- **表演要点**：难得一见的彻底放松大笑。头部先轻仰再连续三次随笑声点动、身体重心左右摇曳带动头发与领饰明显物理晃动，结尾轻呼一口气恢复温柔 `smile`。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleY` | `BodyAngleZ` | `ShoulderL/R` | `MouthOpenY` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `0.0` | `0.0` | `0.0` | `0.00` | `0.10` | `EaseOutQuad` |
| `0.25` | `-4.0` | **`8.5`** | `-7.0` | `3.2` | `-3.5` | `0.55` | `0.78` | `EaseOutBack`（仰头笑出声） |
| `0.55` | `3.5` | `-5.5` | `6.5` | `-2.2` | `2.8` | `-0.15` | `0.55` | `EaseInOutSine` |
| `0.85` | `-3.0` | `4.5` | `-5.0` | `1.8` | `-2.2` | `0.45` | `0.72` | `EaseInOutSine`（笑声起伏 2） |
| `1.15` | `4.0` | `-4.0` | `5.8` | `-1.5` | `2.0` | `-0.10` | `0.48` | `EaseInOutSine` |
| `1.55` | `1.5` | `1.0` | `3.2` | `0.5` | `0.8` | `0.10` | `0.22` | `EaseOutCubic`（笑意收束） |
| `2.00` | `0.0` | `0.0` | `1.2` | `0.0` | `0.0` | `0.00` | `0.00` | `EaseOutSine` |

#### 09. `hesitate_fingers`（手指绞在一起——沉默倒计时循环）
- **时长**：`3.2s` | **循环**：是 | **轨道**：Track 0 / Track 1 | **默认表情**：`serious` / `shy`
- **表演要点**：关键沉默倒计时期间的核心演出（对应 `D2-K2`、`D3-K3`、`D3-K4`、`D5-K8`；公交站 `D4-K5` 时按 6.4 节撑伞掩码规则执行）。双手切换至 `HandPose = 1` 置于胸前，拇指与指节缓慢来回摩挲，头略微垂下，视线在下方与主角之间小心翼翼往返。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleY` | `EyeBallX` | `EyeBallY` | `HandPoseL/R` | `FingersTwine` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `-3.0` | `-8.0` | `-2.5` | `-2.0` | `-0.25` | `-0.35` | `1 / 1` | `-0.80` | `EaseInOutSine` |
| `0.80` | `-1.5` | `-6.5` | `-1.2` | `-1.5` | `0.05` | `-0.10` | `1 / 1` | **`0.85`** | `EaseInOutSine`（手指右搓 + 偷瞄一眼） |
| `1.60` | `2.5` | `-9.5` | `1.8` | `-2.4` | `0.28` | `-0.42` | `1 / 1` | `-0.65` | `EaseInOutSine`（移开视线） |
| `2.40` | `0.5` | `-7.5` | `0.5` | `-1.8` | `0.00` | `-0.18` | `1 / 1` | **`0.75`** | `EaseInOutSine`（再次不安搓指） |
| `3.20` | `-3.0` | `-8.0` | `-2.5` | `-2.0` | `-0.25` | `-0.35` | `1 / 1` | `-0.80` | `EaseInOutSine` |

#### 10. `interrupted`（欲言又止——提前打断判定）
- **时长**：`0.7s` | **循环**：否 | **轨道**：Track 2（P4 最高，前 0.5s 锁定不可打断） | **默认表情**：`flustered` / `confused`
- **表演要点**：玩家在情绪锚点出现前 `>700ms` 提前抢答时触发（`S-1`）。表现“刚张嘴到一半突然呛住收声”：头骤停微退 `0.12s`、嘴部强制瞬间闭合、视线骤然闪向一侧、肩略一紧后失落垂下。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleY` | `ShoulderL/R` | `EyeBallX` | `MouthOpenY` | `UserData` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `0.0` | `0.0` | `0.00` | `0.00` | `0.22` | `sfx:judge_miss` | `EaseOutExpo` |
| `0.12` | `4.5` | `4.0` | `-3.5` | `2.6` | **`0.62`** | `0.35` | **`0.00`** | — | `EaseOutQuint`（猛然收声闭嘴） |
| `0.38` | `7.0` | `-4.5` | `-2.0` | `-1.2` | `-0.15` | `0.55` | `0.00` | — | `EaseInOutQuad`（话咽回肚里，略失落） |
| `0.70` | `3.0` | `-2.5` | `-0.8` | `-0.5` | `-0.10` | `0.20` | `0.00` | — | `EaseOutSine` |

#### 11. `awkward_smile`（勉强苦笑——回应类型不合适）
- **时长**：`1.0s` | **循环**：否 | **轨道**：Track 2 | **默认表情**：`flustered`
- **表演要点**：玩家时机对了但手势方向错（`wrongType`，`A-2`，例如悲伤时刻开了玩笑）。冷汗浮现、眼角僵硬抽笑、头部不自然侧歪并干笑点一下，随后抿嘴垂目。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleZ` | `EyeBallX` | `MouthForm` | `Sweat` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `0.0` | `0.0` | `0.00` | `0.00` | `0.00` | `EaseOutQuad` |
| `0.20` | `-6.0` | `-2.5` | `8.5` | `2.2` | `-0.52` | `0.42` | **`0.90`** | `EaseOutCubic`（僵硬歪头赔笑+冷汗） |
| `0.55` | `-7.5` | `-4.5` | `9.2` | `2.5` | `-0.60` | `0.35` | `1.00` | `EaseInOutSine`（尴尬滞留） |
| `0.82` | `-4.0` | `-6.0` | `4.0` | `1.0` | `-0.30` | `-0.15` | `0.70` | `EaseInOutQuad`（笑容垮掉收束） |
| `1.00` | `-1.5` | `-3.0` | `1.5` | `0.2` | `-0.10` | `-0.05` | `0.35` | `EaseOutSine` |

#### 12. `camera_raise`（举起相机）
- **时长**：`1.0s` | **循环**：否（**尾帧保持 Hold**） | **轨道**：Track 1 | **默认表情**：`serious` / `calm`
- **表演要点**：从胸前垂挂状态双手托起外婆的旧拍立得，稳稳举至右眼前取景位置。头随镜头略微右倾 `5°` 贴近取景窗，左眼自然微微轻眯（`ParamEyeLOpen = 0.35` 模拟单眼取景的细腻真实感）。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleY` | `ArmLA/RA` | `HandPoseL/R` | `HandCamera` | `EyeLOpen` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `0.0` | `0.0` | `0.0 / 0.0` | `0 / 0` | `0.00` | `1.00` | `EaseInOutQuad` |
| `0.15` | `0.0` | `-2.5` | `0.0` | `-0.8` | `2.5 / 2.5` | **`2 / 2`** | `0.12` | `1.00` | `Linear`（手型切为托相机） |
| `0.62` | `-2.5` | `2.0` | `-4.2` | `1.2` | `6.8 / 7.2` | `2 / 2` | `0.82` | `0.65` | `EaseOutCubic`（平稳上举） |
| `0.85` | `-3.2` | `3.0` | `-5.5` | `1.5` | `7.5 / 8.0` | `2 / 2` | **`1.02`** | `0.38` | `EaseOutBack`（极轻微到位缓冲） |
| `1.00` | `-3.0` | `2.8` | `-5.2` | `1.4` | `7.4 / 7.8` | `2 / 2` | **`1.00`** | `0.35` | `EaseOutSine`（尾帧锁止） |

### 6.4 逐动作关键帧时间轴详表（13 ~ 23）

#### 13. `camera_shoot`（按下快门）
- **时长**：`0.5s` | **循环**：否 | **轨道**：Track 1（P4 不可打断） | **默认表情**：`serious`（拍后切 `smile`）
- **表演要点**：衔接 `camera_raise` 尾帧执行。`0.15s` 右食指果断按下快门按键，机身与双臂产生极轻微向下回震（2~3px），闪光片亮起 `0.08s`，同时抛出 `UserData` 锁帧触发 `sfx:shutter` 与 `fx:shutter_flash`。

| 时间 (s) | `AngleY` | `BodyAngleY` | `HandPoseL/R` | `HandCamera` | `CameraShutter` | `CameraFlash` | `EyeL/ROpen` | `UserData` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `2.8` | `1.4` | `3 / 3` | `1.00` | `0.00` | `0.00` | `0.35 / 1.00` | — | `Linear` |
| `0.15` | `2.0` | `1.0` | `3 / 3` | `0.97` | **`1.00`** | **`1.00`** | `0.15 / 0.25` | `sfx:shutter\|fx:shutter_flash` | `EaseOutExpo`（快门下压瞬间轻眨） |
| `0.23` | `2.4` | `1.2` | `3 / 3` | `0.99` | `0.40` | **`0.00`** | `0.45 / 0.90` | — | `EaseOutQuad`（闪光熄灭） |
| `0.38` | `2.8` | `1.4` | `2 / 2` | `1.00` | `0.00` | `0.00` | `0.85 / 1.00` | `sfx:polaroid_eject` | `EaseOutCubic`（按键回弹） |
| `0.50` | `2.6` | `1.3` | `2 / 2` | `1.00` | `0.00` | `0.00` | `1.00 / 1.00` | — | `EaseOutSine` |

#### 14. `hand_over`（双手递出物品）
- **时长**：`1.2s` | **循环**：否（**尾帧保持 Hold**） | **轨道**：Track 1 | **默认表情**：`calm` / `smile`
- **表演要点**：在 D2 天台递出外婆的拍立得（程序预置 `ParamPropItem = 1`）或在 HE 隐藏结局递出交换日记本（预置 `ParamPropItem = 2`）。身体微向前倾、双臂轻柔向镜头前托出，略微低眉而后温和抬眸看玩家，极具郑重交付感。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleY` | `ArmLA/RA` | `HandPoseL/R` | `HandOver` | `EyeBallY` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `0.0` | `0.0` | `0.0 / 0.0` | `0 / 0` | `0.00` | `0.00` | `EaseInOutQuad` |
| `0.18` | `0.0` | `-4.0` | `1.0` | `-1.5` | `2.0 / 2.0` | **`4 / 4`** | `0.15` | `-0.25` | `Linear`（手型切为递物） |
| `0.78` | `1.5` | `-5.5` | `2.8` | **`3.2`** | `5.8 / 5.8` | `4 / 4` | **`0.95`** | `-0.10` | `EaseOutCubic`（身体前倾双手递出） |
| `1.05` | `1.0` | `-2.5` | `2.2` | `2.8` | `6.0 / 6.0` | `4 / 4` | **`1.02`** | `0.08` | `EaseOutBack`（温和抬眸看你） |
| `1.20` | `1.0` | `-2.8` | `2.0` | `2.6` | `5.8 / 5.8` | `4 / 4` | **`1.00`** | `0.06` | `EaseOutSine`（尾帧锁止） |

#### 15. `type_phone`（低头打字循环）
- **时长**：`3.0s` | **循环**：是 | **轨道**：Track 0 / Track 1 | **默认表情**：`calm` / `serious`
- **表演要点**：还原江屿“打两下停顿犹豫一下”的真实打字节奏（呼应手机聊天“对方正在输入…”时断时续设定）。双臂捧手机在胸前，头部下垂 `-15°`，视线紧锁下方屏幕，右拇指不规则轻点。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleY` | `EyeBallY` | `HandPoseL/R` | `Phone` | `PhoneThumb` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `-2.0` | `-15.0` | `-2.0` | `-3.0` | `-0.65` | `5 / 5` | `1.00` | `0.00` | `EaseInOutSine` |
| `0.35` | `-1.5` | `-15.5` | `-1.8` | `-3.1` | `-0.68` | `5 / 5` | `1.00` | **`1.00`** | `EaseOutQuad`（点击 1） |
| `0.55` | `-1.8` | `-15.2` | `-2.0` | `-3.0` | `-0.66` | `5 / 5` | `1.00` | `0.00` | `EaseInQuad` |
| `0.85` | `-1.2` | `-15.8` | `-1.5` | `-3.2` | `-0.70` | `5 / 5` | `1.00` | **`1.00`** | `EaseOutQuad`（点击 2） |
| `1.10` | `-1.5` | `-15.4` | `-1.8` | `-3.0` | `-0.66` | `5 / 5` | `1.00` | `0.00` | `EaseInQuad` |
| `1.95` | `0.5` | `-13.5` | `-0.5` | `-2.6` | `-0.58` | `5 / 5` | `1.00` | `0.00` | `EaseInOutSine`（停顿犹豫） |
| `2.35` | `-1.0` | `-15.6` | `-1.6` | `-3.1` | `-0.68` | `5 / 5` | `1.00` | **`0.90`** | `EaseOutQuad`（点击 3：删改） |
| `3.00` | `-2.0` | `-15.0` | `-2.0` | `-3.0` | `-0.65` | `5 / 5` | `1.00` | `0.00` | `EaseInOutSine` |

#### 16. `walk_in`（入场走入）
- **时长**：`1.5s` | **循环**：否 | **轨道**：Track 1（P3） | **默认表情**：`calm`
- **表演要点**：配合 PixiJS 舞台层水平位移（由目标位偏外 `±220px` 平滑移至标准位 + `Alpha 0→1`）。模型本体演绎三步轻缓步频上下颠簸（`BodyAngleY` 节奏起伏）、微侧肩走近、停步后抬头轻呼一口气站定。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleX` | `BodyAngleY` | `BodyAngleZ` | `ArmLA/RA` | `UserData` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `-10.0` | `-3.0` | `-2.0` | `-5.5` | `-1.5` | `-2.5` | `-2.5 / 2.5` | `sfx:footsteps` | `EaseInOutSine` |
| `0.38` | `-7.0` | `1.5` | `1.5` | `-4.0` | `2.2` | `2.2` | `2.2 / -2.2` | — | `EaseInOutSine`（迈步 1 最高点） |
| `0.75` | `-4.5` | `-2.0` | `-1.8` | `-2.5` | `-1.2` | `-2.0` | `-1.8 / 1.8` | `sfx:footsteps` | `EaseInOutSine`（迈步 2） |
| `1.12` | `-1.5` | `1.2` | `1.0` | `-1.0` | `1.5` | `1.2` | `1.0 / -1.0` | — | `EaseOutCubic`（收步减速） |
| `1.50` | `0.0` | `0.0` | `0.0` | `0.0` | `0.0` | `0.0` | `0.0 / 0.0` | — | `EaseOutSine`（站定） |

#### 17. `walk_out`（转身离场）
- **时长**：`1.5s` | **循环**：否 | **轨道**：Track 1（P3） | **默认表情**：保持当前
- **表演要点**：先微顿 `0.25s` 轻微颔首或垂眼，随即向出口方向（默认右侧 `+X`）转体迈步离去；同步由舞台层在 `0.30s~1.50s` 做 `X +240px` 与 `Alpha 1→0` 淡出。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleX` | `BodyAngleY` | `BodyAngleZ` | `ArmLA/RA` | `UserData` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `0.0` | `0.0` | `0.0` | `0.0` | `0.0 / 0.0` | — | `EaseInQuad` |
| `0.28` | `6.5` | `-4.5` | `2.0` | `3.5` | `-1.2` | `1.5` | `-0.8 / 0.8` | — | `EaseInOutQuad`（微垂首转身） |
| `0.65` | `16.0` | `-1.0` | `-1.5` | `7.0` | `1.8` | `-2.0` | `2.2 / -2.2` | `sfx:footsteps` | `EaseInOutSine`（迈出第一步） |
| `1.08` | `22.0` | `-2.5` | `1.8` | `8.5` | `-1.0` | `2.2` | `-2.4 / 2.4` | `sfx:footsteps` | `EaseInOutSine`（第二步） |
| `1.50` | `24.0` | `0.5` | `-1.0` | `9.0` | `1.2` | `-1.5` | `1.8 / -1.8` | — | `EaseInSine` |

#### 18. `umbrella_hold`（雨中撑伞待机循环——仅 `full` 全身变体）
- **时长**：`4.8s` | **循环**：是 | **轨道**：Track 0（P1） | **默认表情**：`calm` / `sad`
- **表演要点**：周四暴雨公交站全场底层循环。左手（`L`）高举稳稳撑住透明折叠伞，伞面随暴雨斜风缓慢左右倾摆（`ParamUmbrellaSway` 与物理引擎共同作用），身体略向主角侧微微倾斜（仿佛下意识把伞多偏向主角那边一点——细腻的性格叙事！），右手保持自然垂放或轻扶胸前相机挂绳。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleZ` | `ArmLA/LB` | `ArmRA/RB` | `HandPoseL/R` | `Umbrella` | `UmbrellaSway` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `2.0` | `-2.0` | `-1.5` | `-1.8` | `7.5 / 6.5` | `0.0 / 0.0` | `6 / 0` | `1.00` | `-0.35` | `EaseInOutSine` |
| `1.20` | `3.2` | `-0.8` | `0.2` | `-1.0` | `7.8 / 6.8` | `0.4 / 0.2` | `6 / 0` | `1.00` | `0.30` | `EaseInOutSine`（伞随风右倾） |
| `2.40` | `1.5` | `-2.8` | `-2.2` | `-2.2` | `7.3 / 6.4` | `-0.3 / 0.0` | `6 / 0` | `1.00` | `-0.50` | `EaseInOutSine`（阵风压伞微晃） |
| `3.60` | `2.8` | `-1.2` | `-0.6` | `-1.3` | `7.6 / 6.7` | `0.2 / 0.3` | `6 / 0` | `1.00` | `0.22` | `EaseInOutSine` |
| `4.80` | `2.0` | `-2.0` | `-1.5` | `-1.8` | `7.5 / 6.5` | `0.0 / 0.0` | `6 / 0` | `1.00` | `-0.35` | `EaseInOutSine` |

#### 19. `turn_back`（转身回头）
- **时长**：`1.0s` | **循环**：否 | **轨道**：Track 1 | **默认表情**：`smile` / `surprised`
- **表演要点**：在走廊、放学或周六车站离别时被主角叫住回头。从背侧偏转角快速柔顺地回转至正面，发丝与领带产生漂亮的滞后回甩物理曲线，眼神率先锁定玩家后露出柔和神情。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleX` | `BodyAngleZ` | `EyeBallX` | 缓动类型 |
|---|---|---|---|---|---|---|---|
| `0.00` | `22.0` | `-3.0` | `4.0` | `8.5` | `3.0` | `0.60` | `EaseOutExpo` |
| `0.24` | `10.0` | `1.5` | `1.0` | `5.0` | `1.2` | **`-0.15`** | `EaseOutCubic`（眼球率先回眸） |
| `0.58` | **`-2.5`** | `2.5` | `-3.2` | `-0.8` | `-1.0` | `0.00` | `EaseOutBack`（转正微过冲带起发丝甩动） |
| `1.00` | `0.0` | `0.8` | `-1.0` | `0.0` | `0.0` | `0.00` | `EaseOutSine` |

#### 20. `tear_smile`（含泪微笑——情感高潮演出）
- **时长**：`2.0s` | **循环**：否 | **轨道**：Track 1（P3，前 1.4s 锁定） | **默认表情**：`tear_smile`
- **表演要点**：周四公交站真相坦白（`D4-TR`）及周五终章真结局的情感顶点。先轻闭双目 `0.45s` 深吸一口释怀的长气、肩膀终于卸去重负缓缓沉下，再轻轻睁开泛着泪光的双眼，**`0.85s` 触发一颗晶莹泪珠沿脸颊缓缓滑落（`ParamTearFall 0→1`）**，同时头微微侧倾朝主角绽开最真挚的笑容。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleY` | `ShoulderL/R` | `EyeL/ROpen` | `Tear` | `TearFall` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `-3.0` | `0.0` | `-1.0` | `0.25` | `0.85` | `0.65` | `0.00` | `EaseInOutSine` |
| `0.42` | `-2.0` | `-7.5` | `-3.0` | `-2.2` | **`-0.45`** | **`0.02`** | `0.95` | `0.00` | `EaseInOutQuad`（轻闭眼落肩卸重负） |
| `0.85` | `-1.0` | `-2.0` | `2.5` | `0.5` | `-0.20` | `0.86` | **`1.00`** | **`0.18`** | `EaseOutCubic`（睁眼蓄泪将落） |
| `1.45` | `1.5` | `1.5` | `5.8` | `1.2` | `-0.10` | `0.84` | `1.00` | **`0.78`** | `EaseInOutSine`（泪珠滑过脸颊、温柔歪头笑） |
| `2.00` | `1.0` | `1.0` | `4.5` | `0.8` | `0.00` | `0.84` | `0.92` | **`1.00`** | `EaseOutSine`（泪珠淡出，微笑留驻） |

#### 21. `wave_goodbye`（挥手告别）
- **时长**：`1.5s` | **循环**：否 | **轨道**：Track 1 | **默认表情**：`smile` / `tear_smile`
- **表演要点**：右手平稳抬至肩侧（切换 `HandPoseR = 7`），手腕柔和左右挥动两下（非夸张活泼的大力摇臂，符合江屿沉静温柔的性格），最后轻缓放下恢复自然垂手。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleZ` | `ArmRA/RB` | `HandPoseR` | `WaveSway` | 缓动类型 |
|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `0.0` | `0.0` | `0.0 / 0.0` | `0` | `0.00` | `EaseOutQuad` |
| `0.22` | `1.0` | `1.5` | `3.0` | `1.2` | `6.8 / 5.5` | **`7`** | `-0.55` | `EaseOutCubic`（抬起右手） |
| `0.52` | `1.5` | `2.0` | `4.5` | `1.6` | `7.4 / 6.2` | `7` | **`0.85`** | `EaseInOutSine`（右摆 1） |
| `0.82` | `0.8` | `1.8` | `3.2` | `1.0` | `7.2 / 6.0` | `7` | **`-0.80`** | `EaseInOutSine`（左摆 1） |
| `1.10` | `1.2` | `1.5` | `4.0` | `1.3` | `7.0 / 5.8` | `7` | **`0.65`** | `EaseInOutSine`（右摆 2） |
| `1.35` | `0.5` | `0.5` | `1.5` | `0.4` | `2.0 / 1.5` | `7→0` | `0.00` | `EaseInOutQuad`（缓放手） |
| `1.50` | `0.0` | `0.0` | `0.5` | `0.0` | `0.0 / 0.0` | **`0`** | `0.00` | `EaseOutSine` |

#### 22. `nod`（柔和点头——设计圣经 10.3 新增，用于 `down` 倾听回应）
- **时长**：`0.8s` | **循环**：否 | **轨道**：Track 2 | **默认表情**：`smile` 或保持当前
- **表演要点**：玩家向下拖拽“倾听”命中锚点时的即时反应。头部与上身顺畅向下轻点一次（`AngleY` 下沉至 `-11°`），同时眼睑极轻微温柔半眨再柔缓抬起，传递“我感受到你在认真听”的安心感。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleY` | `EyeL/ROpen` | `EyeL/RSmile` | 缓动类型 |
|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `0.0` | `0.0` | `1.00` | `0.20` | `EaseOutQuad` |
| `0.12` | `0.0` | `2.0` | `1.0` | `0.6` | `0.95` | `0.30` | `EaseOutSine`（轻微预备蓄势） |
| `0.34` | `0.5` | **`-11.5`** | `2.8` | **`-2.4`** | `0.65` | `0.55` | `EaseInOutCubic`（温柔颔首） |
| `0.60` | `0.5` | `0.8` | `2.0` | `0.4` | `0.98` | `0.48` | `EaseOutBack`（轻柔抬首） |
| `0.80` | `0.0` | `0.0` | `1.0` | `0.0` | `1.00` | `0.40` | `EaseOutSine` |

#### 23. `think`（微仰思索——设计圣经 10.3 新增，用于 `up` 追问回应）
- **时长**：`1.1s` | **循环**：否 | **轨道**：Track 2 | **默认表情**：`confused` / `serious`
- **表演要点**：对应总览 6.1“追问：稍微后仰，思考，然后继续讲更多”。前 `0.25s` 身体与头部微微后仰并向左上方轻倾，视线斜飘向右上方做回忆检索，停留 `0.4s` 后视线回落锁定玩家准备说出深层信息。

| 时间 (s) | `AngleX` | `AngleY` | `AngleZ` | `BodyAngleY` | `EyeBallX` | `EyeBallY` | `BrowRY` (Add) | 缓动类型 |
|---|---|---|---|---|---|---|---|---|
| `0.00` | `0.0` | `0.0` | `0.0` | `0.0` | `0.00` | `0.00` | `0.00` | `EaseOutQuad` |
| `0.24` | `-5.5` | **`6.5`** | **`-6.5`** | **`2.2`** | **`0.48`** | **`0.42`** | `0.22` | `EaseOutCubic`（微后仰斜望思索） |
| `0.65` | `-6.2` | `5.8` | `-7.0` | `2.0` | `0.52` | `0.38` | `0.20` | `EaseInOutSine`（短暂思忖） |
| `0.92` | `-1.0` | `1.2` | `-1.5` | `0.4` | `0.05` | `0.05` | `0.05` | `EaseOutQuart`（回神看玩家准备开口） |
| `1.10` | `0.0` | `0.0` | `0.0` | `0.0` | `0.00` | `0.00` | `0.00` | `EaseOutSine` |

---

### 6.5 暴雨撑伞态（`umbrella_hold`）动作轨道遮罩兼容规则

在周四公交站（`bg:busstop time:rain`）中，江屿加载全身模型且 Track 0 持续运行 `umbrella_hold`（左手持伞 `ParamHandPoseL = 6`、`ParamUmbrella = 1`）。但该场景同时触发 5 个锚点（`D4-AN1`~`D4-AN5`）、`D4-K5` 沉默点及 `D4-TR` 真相坦白。为避免 `hesitate_fingers`、`camera_raise`、`tear_smile` 等共享动作把左手切回 `0/1/2` 导致雨伞突然消失或悬空，前端 `MotionTrackMixer` 必须启用 **撑伞左臂保护掩码（`UMBRELLA_LOCK_MASK`）**：

- **被锁定参数集合**：`{ ParamUmbrella, ParamUmbrellaSway, ParamHandPoseL, ParamArmLA, ParamArmLB }`。
- **规则**：当且仅当角色处于 `isHoldingUmbrella = true` 状态时：
  1. 任何写入 Track 1 / Track 2 的动作均**自动过滤上述 5 个参数的曲线写入**，强行保留 Track 0 `umbrella_hold` 的持伞左臂与伞体。
  2. 触发 `hesitate_fingers`（`D4-K5`）时，忽略 `HandPoseL/R = 1`，保留头部低垂、视线不安游移与呼吸沉重，同时右手由程序微抬至胸前轻碰挂绳（`ParamArmRA = 2.8, ParamArmRB = 4.5`），完美演绎单手撑伞时的局促犹豫。
  3. 触发 `D4-AN4`（“相纸只剩最后一张了”→ `right` 靠近完美触发 `clue_film`）时，仅抬起右手微托胸前垂挂的相机（`ParamHandCamera` 插值至 `0.45`），并触发镜头推近特写相机背面计数窗“1”（`Prop_Camera_Counter`），全程左手伞体纹丝不穿帮。

---

## 7. 运行时动画控制规范（供前端程序实现）

本节直接面向前端程序（`TypeScript + PixiJS v7 + pixi-live2d-display`），定义 Live2D 导演控制器的完整架构与核心算法。性能与体验红线：**从玩家手势输入确认到 Live2D 产生首帧可见反馈的端到端延迟必须 `≤ 100 ms`（建议控制在 2~3 帧即 33~50 ms 内）**。

---

### 7.1 五层轨道分层架构（Motion & Parameter Pipeline）

Cubism 每帧更新循环 `onBeforeModelUpdate(dt)` 严格按 **Track 0 → Track 1 → Track 2 → Track 3 → Track 4 → Physics → `model.update()`** 的确定性顺序执行，避免参数互相踩踏：

```mermaid
flowchart LR
    T0["Track 0: 待机底层循环\nidle_breath / idle_window / umbrella_hold"] --> T1["Track 1: 主演出动作\ncamera_raise / hand_over / walk_in / tear_smile"]
    T1 --> T2["Track 2: 情绪时机高优叠加层\nlook_at / look_away / nod / think / interrupted / awkward_smile"]
    T2 --> T3["Track 3: 表情混合层\n11 套 exp3.json（Add/Multiply/Overwrite）"]
    T3 --> T4["Track 4: 程序化实时叠加\n呼吸 + 自动眨眼 + 视线跟随 + 口型同步"]
    T4 --> PH["Physics 物理演算\nphysics3.json + WindController"]
    PH --> OUT["CoreModel.update()\n提交 WebGL 渲染"]
```

#### 各轨道职责、冲突裁决与权重混合公式

| 轨道 | 优先级 | 允许并发数 | 冲突与打断规则 | 混合模式 |
|---|---|---|---|---|
| **Track 0**（待机底层） | `P1`（最低） | 1（可与切换目标做 0.4s 交叉淡化） | 永不为空；切场景或姿态时替换（如教室用 `idle_window`，公交站用 `umbrella_hold`，其余默认 `idle_breath`） | 直接写入基准姿态 |
| **Track 1**（主演出动作） | `P2` / `P3` | 1 | 受 Ink `# motion:<id>` 驱动；新 Track 1 动作以 `0.25s` 交叉淡入替换旧动作；若设置了 `holdLastFrame`（如 `camera_raise`/`hand_over`），播完后持续以权重 `1.0` 覆盖 Track 0 对应参数，直到收到释放信号或新动作 | 按权重 $w_1 \in [0,1]$ 覆写受影响参数（未含曲线的参数透传 Track 0） |
| **Track 2**（情绪反应叠加层） | `P3` / `P4` | 1 | **专供情绪时机手势实时反馈**；以极快 `FadeIn = 0.08s` 抢占打断 Track 0 与普通 Track 1（但受 `UMBRELLA_LOCK_MASK` 及 `P4` 锁帧动作约束）；播完自动在 `0.25s` 内淡出回落至 Track 1 / Track 0 | 仅覆写动作内含曲线（主要是头部、肩部、视线、局部表情微调），不破坏 Track 1 手持道具 |
| **Track 3**（表情层） | 独立面部槽 | 1（带旧表情淡出队列） | 由 `# exp:<id>` 或锚点反应触发；按各表情定义的 `FadeInTime`/`FadeOutTime` 平滑插值 | 严格遵循 `exp3.json` 各参数 `Overwrite` / `Multiply` / `Add` |
| **Track 4**（程序化叠加） | 最终修饰层 | 4 子模块并行 | 始终按固定子序执行：**呼吸 → 视线跟随 → 自动眨眼 → 口型同步** | 均以 `Add`（呼吸/视线/口型）或 `Multiply`（眨眼）叠加在前面结果之上，并统一 Clamp 至参数 `[Min, Max]` |

#### 核心控制器接口约定（TypeScript）

```typescript
export type GestureType = 'tap' | 'up' | 'down' | 'left' | 'right';
export type JudgeResult = 'perfect' | 'good' | 'wrongType' | 'interrupt' | 'miss';

export interface Live2DCharacterController {
  readonly charId: 'jiangyu' | 'xiaoman' | 'zhou';
  setBaseIdle(motionId: string, fadeSec?: number): void;                  // Track 0
  playMainMotion(motionId: string, opts?: { holdLastFrame?: boolean; propItem?: 0 | 1 | 2 }): Promise<void>; // Track 1
  triggerReaction(motionId: string, expId?: string, priority?: number): void; // Track 2（≤100ms 响应）
  setExpression(expId: string, fadeInMs?: number): void;                  // Track 3
  setUmbrellaMode(enabled: boolean): void;                                // 启停 UMBRELLA_LOCK_MASK
  setGazeConfig(enabled: boolean, affectionA: number): void;              // Track 4 视线参数
  feedLipSyncAmplitude(rms: number, isPunctuationPause: boolean): void;   // Track 4 口型驱动
  update(dtSec: number, audioTimeSec: number): void;
}
```

---

### 7.2 自动眨眼算法规格

为避免机械式等间隔眨眼，程序关闭 `pixi-live2d-display` 默认内置的简易正弦眨眼，改用以下三段非对称状态机驱动 `ParamEyeLOpen` 与 `ParamEyeROpen`（以 **Multiply 乘算**方式写入 Track 4，确保与表情层完美共存）：

#### 核心参数表

| 算法参数 | 规范数值 | 说明 |
|---|---|---|
| 单次眨眼间隔 $T_{\text{interval}}$ | `Uniform(2.5, 6.0) s`（偏向 3.5~4.8s 三角分布更佳） | 基准值；当 `exp === 'serious'` 时乘 `1.35`，`exp === 'flustered'` 时乘 `0.65` |
| 双眨概率 $P_{\text{double}}$ | **`15%` (`0.15`)** | 一次眨眼结束后有 15% 概率在 `120 ms` 后立即触发第二次快捷眨眼（增强生动感） |
| 闭眼时长 $T_{\text{close}}$ | `65 ms` | 曲线：`EaseInQuad`（快速合眼） |
| 闭眼停留 $T_{\text{hold}}$ | `35 ms` | 完全闭合并保持极短时间（`exp === 'sad'` 时延长至 `65 ms`） |
| 睁眼时长 $T_{\text{open}}$ | `110 ms` | 曲线：`EaseOutCubic`（自然轻缓睁开，比闭眼慢） |
| **表情抑制规则表** | — | **`laugh`**：完全抑制（乘数保持 `1.0`，由表情自身维持 `EyeOpen=0` 弯月眼）<br>**`shy`**：强抑制（跳过 70% 的眨眼触发，或改为半闭微颤 `minEye = 0.25` 防抢戏）<br>**`surprised`**：表情切入后前 `600 ms` 强制锁定不眨眼，表现惊愕定格<br>**`tear_smile`**：动作播放期间由 `motion3` 曲线接管，播放结束后恢复半抑制（间隔 `×1.4`） |

#### 参考实现代码（TypeScript）

```typescript
export class AutoBlinkController {
  private timer = 3.2;
  private state: 'open' | 'closing' | 'hold' | 'opening' | 'double_gap' = 'open';
  private stateTime = 0;
  private pendingDouble = false;
  private suppressUntil = 0;

  public onExpressionChanged(expId: string, nowSec: number): void {
    if (expId === 'surprised') this.suppressUntil = nowSec + 0.6;
  }

  public update(dt: number, nowSec: number, expId: string, motionOverridesEye: boolean): number {
    // 返回乘算系数 [0, 1]，最终写为 currentEyeOpen *= blinkFactor
    if (motionOverridesEye || expId === 'laugh' || nowSec < this.suppressUntil) {
      this.state = 'open';
      return 1.0;
    }

    const tClose = 0.065;
    const tHold = expId === 'sad' ? 0.065 : 0.035;
    const tOpen = 0.110;
    const tGap = 0.120;

    if (this.state === 'open') {
      this.timer -= dt;
      if (this.timer <= 0) {
        // shy 表情 70% 抑制本次眨眼
        if (expId === 'shy' && Math.random() < 0.70) {
          this.timer = this.nextInterval(expId);
          return 1.0;
        }
        this.state = 'closing';
        this.stateTime = 0;
        this.pendingDouble = Math.random() < 0.15; // 15% 双眨概率
      }
      return 1.0;
    }

    this.stateTime += dt;
    switch (this.state) {
      case 'closing':
        if (this.stateTime >= tClose) { this.state = 'hold'; this.stateTime = 0; return 0.0; }
        return 1.0 - Math.pow(this.stateTime / tClose, 2); // EaseInQuad
      case 'hold':
        if (this.stateTime >= tHold) { this.state = 'opening'; this.stateTime = 0; }
        return 0.0;
      case 'opening':
        if (this.stateTime >= tOpen) {
          if (this.pendingDouble) {
            this.pendingDouble = false;
            this.state = 'double_gap';
            this.stateTime = 0;
          } else {
            this.state = 'open';
            this.timer = this.nextInterval(expId);
          }
          return 1.0;
        }
        return 1.0 - Math.pow(1.0 - this.stateTime / tOpen, 3); // EaseOutCubic
      case 'double_gap':
        if (this.stateTime >= tGap) { this.state = 'closing'; this.stateTime = 0; }
        return 1.0;
    }
  }

  private nextInterval(expId: string): number {
    const base = 2.5 + Math.random() * 3.5; // [2.5, 6.0] 秒
    if (expId === 'serious' || expId === 'tear_smile') return base * 1.35;
    if (expId === 'flustered') return base * 0.65;
    return base;
  }
}
```

---

### 7.3 视线跟随与心意 `A` 动态注视算法

根据总览 7.1 与 8.2，本作不向玩家显示好感度数字，而是通过**“江屿的视线（心意高时更常看向你）”**与亲密/靠近场景下的实时眼神跟随，让玩家直觉感受到关系的升温。

#### 1. 鼠标/触控归一化坐标与阻尼插值公式

以立绘**双眼中点**的屏幕投影坐标 $(E_x, E_y)$ 为原点，将鼠标（PC）或按住拖拽触控点（移动端）屏幕坐标 $(P_x, P_y)$ 归一化为目标向量 $(u_x, u_y) \in [-1, 1]^2$：

$$u_x = \text{clamp}\left(\frac{P_x - E_x}{0.45 \cdot W_{\text{viewport}}}, -1, 1\right), \quad u_y = \text{clamp}\left(\frac{E_y - P_y}{0.45 \cdot H_{\text{viewport}}}, -1, 1\right)$$

> 注：屏幕像素 `Y` 轴向下为正，Live2D `ParamEyeBallY` 与 `ParamAngleY` 向上为正，因此分子为 $E_y - P_y$。为防光标微小抖动导致头部高频晃动，施加径向死区 `deadzone = 0.06`（当 $\sqrt{u_x^2+u_y^2} < 0.06$ 时置为 `0`）。

采用帧率无关的**指数阻尼插值（Exponential Damping）**分别更新眼球向量 $(g_x, g_y)$ 与头部滞后向量 $(h_x, h_y)$（眼球反应比头部快一倍，还原真实人类“先转眼珠再转头”的生理规律）：

$$g(t + \Delta t) = g(t) + \big(u_{\text{eff}} - g(t)\big) \cdot \big(1 - e^{-\lambda_{\text{eye}} \cdot \Delta t}\big), \quad \lambda_{\text{eye}} = 10.0\text{ s}^{-1}$$

$$h(t + \Delta t) = h(t) + \big(u_{\text{eff}} - h(t)\big) \cdot \big(1 - e^{-\lambda_{\text{head}} \cdot \Delta t}\big), \quad \lambda_{\text{head}} = 4.2\text{ s}^{-1}$$

#### 2. 参数映射比例与安全限幅

为防止玩家将鼠标甩到屏幕极角时角色出现翻白眼或拧断脖子的诡异表现，施加严格限幅（全部以 `Add` 方式写入 Track 4）：

| 目标参数 | 映射公式 | 单轴最大叠加限幅 | 备注 |
|---|---|---|---|
| `ParamEyeBallX` | $+0.68 \cdot g_x$ | `[-0.68, +0.68]` | 留出 0.32 余量防翻白眼 |
| `ParamEyeBallY` | $+0.55 \cdot g_y$ | `[-0.55, +0.55]` | 向上看时尤须限幅防露下眼白 |
| `ParamAngleX` | $+14.0 \cdot h_x$ | `[-14.0, +14.0]` | 头部柔和伴随转角 |
| `ParamAngleY` | $+10.0 \cdot h_y$ | `[-10.0, +10.0]` | 微微仰俯跟随 |
| `ParamAngleZ` | $-4.5 \cdot h_x$ | `[-4.5, +4.5]` | 转头伴随轻微自然歪头，增强呼吸感 |
| `ParamBodyAngleX` | $+3.0 \cdot h_x$ | `[-3.0, +3.0]` | 极微弱胸腔跟随 |

#### 3. 随心意 `A`（0~100，初始 40）动态调节注视概率

在非强制跟随场景（常规对话站立时），前端每隔 `3.5 ~ 7.0 s` 采样一次“是否主动注视玩家光标/镜头中心”的倾向：

$$P_{\text{gaze}}(A) = \text{clamp}\left(0.20 + 0.0075 \cdot A,\ 0.20,\ 0.92\right)$$

| 心意 `A` 区间 | 对应注视概率 $P_{\text{gaze}}(A)$ | 视觉表现特征（替代好感数值条） |
|---|---|---|
| `A < 35`（疏离/坏结局预警） | `20% ~ 46%` | 多数时候偏向垂目或望向画外偏侧 `(±0.35, -0.18)`，偶有极短一瞥即避开，传达戒备与失落 |
| `35 ≤ A < 65`（初识至亲近） | `46% ~ 69%` | 礼貌自然看向光标方向；如果玩家持续将鼠标停留在江屿双眼中点附近超过 **`2.4 s`**，触发 1 次轻量害羞移开（偏移 `+0.42, -0.20` 持续 1.2s + `ParamCheek += 0.15`） |
| `A ≥ 65`（好结局阈值以上） | `69% ~ 92%` | 温柔笃定地高频注视玩家，头颈随光标轻柔偏转；持续对视达 `3.5 s` 才略带微笑红脸微垂眼帘 |

#### 4. 分场景视线跟随开关矩阵

| 场景 / 状态 | 眼球跟随权重 | 头部跟随权重 | 特殊说明 |
|---|---|---|---|
| **“靠近”手势推近态 / 亲密独处**（天台、便利店、雨中公交站、终章天台） | **`1.0`（全开）** | **`1.0`（全开）** | 视线跟随体验最核心的场景；若开启“减少动态效果”，头部权重降为 `0.3` |
| 常规对话（教室、图书馆、活动室、走廊、车站） | `0.75` | `0.55` | 叠加 $P_{\text{gaze}}(A)$ 概率自然移目，不过度死盯光标 |
| `idle_window`（靠窗望外） / `type_phone`（低头打字） | `0.0`（禁用） | `0.0`（禁用） | 锁定动作本身视线，防止人物低头打字时眼球诡异上翻看鼠标 |
| `camera_raise` / `camera_shoot` / `walk_in` / `walk_out` / 手机全屏打开 / 日记全屏打开 / 结局 CG | `0.0`（禁用） | `0.0`（禁用） | 演出/界面锁定期暂停更新并平滑衰减归零（0.3s） |

---

### 7.4 口型同步算法规格（对接 Tone.js 程序化说话音）

本作无真人配音，全部台词由 Tone.js 在每个汉字打出时合成短促音节（见设计圣经 4.2~4.5 及总览 9.4：江屿 A 正弦波偏低、江屿 B 正弦波偏中、小满方波高音、老周三角波低音、林老师锯齿波中音）。前端从 Tone.js 角色说话音总线的 `Tone.Analyser('waveform', 256)` 实时提取 RMS 包络振幅，驱动当前说话角色的 `ParamMouthOpenY`：

#### 1. 信号映射与非对称平滑公式

1. **计算帧 RMS**：对波形采样数组 $x_i \in [-1, 1]$ 求均方根 $E_{\text{rms}} = \sqrt{\frac{1}{N}\sum x_i^2}$。
2. **噪声门限与增益归一化**：
   $$V_{\text{raw}} = \text{clamp}\left(\frac{\max(0,\ E_{\text{rms}} - \tau_{\text{gate}})}{E_{\text{ref}}},\ 0,\ 1\right)^{0.85} \cdot K_{\text{char}}$$
   - 门限 $\tau_{\text{gate}} = 0.018$（滤除 Web Audio 极微弱底噪）
   - 参考满幅 $E_{\text{ref}} = 0.22$（依据 Tone.js 说话音 Gain 标定）
   - 角色口型系数 $K_{\text{char}}$：**江屿 = `0.65`**（吐字含蓄轻柔，不会大张大合）、**陈小满 = `0.95`**（语速快、活泼大开口）、**老周 = `0.55`**（沉稳慢速小幅度）。
3. **非对称平滑滤波（Attack 快开、Release 缓闭）**：
   $$m(t) = \begin{cases} m(t-1) + \alpha_{\text{up}} \cdot (V_{\text{raw}} - m(t-1)), & V_{\text{raw}} > m(t-1),\ \alpha_{\text{up}} = 0.42 \\ m(t-1) + \alpha_{\text{down}} \cdot (V_{\text{raw}} - m(t-1)), & V_{\text{raw}} \le m(t-1),\ \alpha_{\text{down}} = 0.24 \end{cases}$$
   （上述系数以 60fps 为基准，运行时按 $1 - (1 - \alpha)^{60 \cdot \Delta t}$ 做帧率无关换算。）

#### 2. 标点符号、省略号与内心独白强制闭口规则

为了匹配设计圣经 4.2“江屿话少、常用 `……` 停顿”和 11 节“主角独白用 `（括号）`”的叙事特征，打字机引擎每吐出一个字符时同步推送 `speechState` 给口型控制器：

| 文本情境 | 口型同步行为 | 细节说明 |
|---|---|---|
| 普通汉字 / 字母 / 数字 | 正常开放音频包络驱动 | 仅作用于当前说话者（`currentSpeakerId`）；非说话角色强制 `target = 0` |
| **省略号 `……` / `...`、破折号 `——`、句号 `。`、问号 `？`、逗号 `，`** | **立即强制置 `isPunctuationPause = true`，目标值拉回 `0`** | 在省略号逐点打印期间不发说话音、嘴部干净闭拢，精准呈现江屿“把话说一半停下”的沉默张力 |
| **括号内心独白 `（……）` 与旁白（无角色名）** | **所有立绘口型完全静默 (`0`)** | 严禁旁白或主角心里话时江屿在台上对口型 |
| 用户静音（说话音音量 = `0`）或跳过打字瞬间出完 | 若仅用户调低音量（非跳过）：通过 `Tone.Analyser` 挂在 **主音量滑块前的 Pre-Fader 节点**，保证静音游玩时人物说话依然有自然口型；若玩家点击直接显示整句，则 `180ms` 内平滑闭口 | 无障碍兼容关键细节 |

---

### 7.5 情绪时机判定 → 动作与表情映射全表

#### 1. 通用 5 手势 × 5 判定矩阵（严格对齐设计圣经 6.1）

| 玩家手势 | `perfect`（±300ms 且类型正确） | `good`（±700ms 且类型正确） | `wrongType`（±700ms 类型错误） | `interrupt`（提前 >700ms 打断） | `miss`（无回应或 >700ms） |
|---|---|---|---|---|---|
| **`tap`（点击 = 共鸣）** | 数值：**`S+3`**<br>动作：`look_at` (Track 2)<br>表情：`smile`（若哀伤语境保留 `sad`/`tear_smile`）<br>音效：`judge_perfect` | 数值：**`S+1`**<br>动作：`look_at`（权重 `0.7` 柔和版）<br>表情：维持原表情或轻切 `smile`<br>音效：`judge_good` | 数值：**`A-2`**<br>动作：`awkward_smile`<br>表情：`flustered`<br>音效：`judge_miss` | 数值：**`S-1`**<br>动作：`interrupted`<br>表情：`flustered` / `confused`<br>音效：`judge_miss` | 数值：无变化<br>动作：无打断<br>表情：维持原状 |
| **`up`（上拖 = 追问）** | 数值：**`S+3`**<br>动作：**`think`** (Track 2，若戳破循环谎言如 `D3-AN1` 改用 `surprise_back`)<br>表情：`serious` / `surprised`（视节点）<br>音效：`judge_perfect` | 数值：**`S+1`**<br>动作：`think`（权重 `0.75`）<br>表情：`confused` / `serious`<br>音效：`judge_good` | 数值：**`A-2`**<br>动作：`awkward_smile`<br>表情：`flustered`<br>音效：`judge_miss` | 数值：**`S-1`**<br>动作：`interrupted`<br>表情：`flustered`<br>音效：`judge_miss` | 同上 |
| **`down`（下拖 = 倾听）** | 数值：**`S+3`**<br>动作：**`nod`** (Track 2，语气放缓，视线柔化)<br>表情：`smile` / `calm`（悲伤锚点切柔和 `sad`）<br>音效：`judge_perfect` | 数值：**`S+1`**<br>动作：`nod`（幅度 `0.7x`）<br>表情：维持原状<br>音效：`judge_good` | 数值：**`A-2`**<br>动作：`awkward_smile`<br>表情：`flustered`<br>音效：`judge_miss` | 数值：**`S-1`**<br>动作：`interrupted`<br>表情：`flustered`<br>音效：`judge_miss` | 同上 |
| **`left`（左拖 = 玩笑）** | 数值：**`S+3`**<br>动作：`laugh_soft` (Track 2)<br>表情：`smile` / `laugh`<br>音效：`judge_perfect` | 数值：**`S+1`**<br>动作：`laugh_soft`（轻笑半程）<br>表情：`smile`<br>音效：`judge_good` | 数值：**`A-2`**<br>动作：`awkward_smile`（伤感处开玩笑触发苦笑+冷汗）<br>表情：`flustered` / `pout`<br>音效：`judge_miss` | 数值：**`S-1`**<br>动作：`interrupted`<br>表情：`flustered`<br>音效：`judge_miss` | 同上 |
| **`right`（右拖 = 靠近）** | 数值：**`S+3` 且额外 `A+1`**<br>动作：`shy_down` 或 `look_away`（配合**镜头推近 1.16x** + 背景虚化）<br>表情：`shy`（`ParamCheek` 迅速升至 `0.85+`）<br>音效：`judge_perfect` | 数值：**`S+1`**（无额外 `A+1`）<br>动作：`look_away`（配合轻推近 `1.08x`）<br>表情：`shy`<br>音效：`judge_good` | 数值：**`A-2`**<br>动作：`surprise_back` 后切 `awkward_smile`（过度唐突靠近）<br>表情：`flustered`<br>音效：`judge_miss` | 数值：**`S-1`**<br>动作：`interrupted`<br>表情：`flustered`<br>音效：`judge_miss` | 同上 |

#### 2. 全部 22 个情绪锚点（`D1-AN1` ~ `D5-AN5`）特殊动画覆写表（核对设计圣经第 7 节）

除遵循上述通用表外，下列关键剧情节点在 `perfect` 命中时执行专属复合演出（所有正确手势均已逐一对照设计圣经第 7 节核验）：

| 节点编号 | 锚点词 | 正确手势 | `perfect` 专属动画 / 表情 / 镜头覆盖 |
|---|---|---|---|
| `D1-AN1` | 拍照 | `up` | `think` + `smile`（略感意外有人问起爱好） |
| `D1-AN2` | 日落 | `tap` | `look_at` + `smile`（教学关高光共鸣，眼神瞬间亮起） |
| `D1-AN3` | 一学期 | `down` | `nod` + `calm`（温和低眉，带一丝隐忍落寞） |
| `D2-AN1` | 外婆 | `down` | `nod` + `calm`（配合手中已举起/捧着相机） |
| `D2-AN2` | 消失 | `tap` | `look_at` + `serious` |
| `D2-AN3` | 舍不得 | `tap` | `look_at` + `sad`（眼眶微湿 `ParamTear=0.35`） |
| `D2-AN4` | 重来 | `up` | **`surprise_back`** + `flustered`（微惊，迅速掩饰，铺垫 `D2-K2`） |
| `D3-AN1` | 每次 | `up` | **`surprise_back`** + `flustered`（说漏嘴被追问慌张解释；同屏小满自动切 `xm_shock` 起疑） |
| `D3-AN2` | 转学 | `down` | `nod` + `sad` |
| `D3-AN3` | 告别 | `tap` | `look_at` + `sad` |
| `D3-AN4` | 变熟 | `right` | **`shy_down`** + `shy` + **首次“靠近”教学镜头推近 `1.18x`**（`S+3, A+1`） |
| `D3-AN5` | 一样 / 不一样 | `up` | 若 `fateChoice=changed` 播放 **`surprise_back`** + `surprised`；若 `same` 播放 `think` + `sad` |
| `D4-AN1` | 伞 | `left` | **`laugh_soft`** + `smile`（暴雨中唯一轻松笑点，撑伞掩码保持激活） |
| `D4-AN2` | 倒影 | `down` | `nod` + `calm`（伞面雨滴高光微微闪烁） |
| `D4-AN3` | 重新 | `up` | `think` + `serious` |
| `D4-AN4` | 相纸 | `right` | **专属特写演出**：镜头推近至 `1.25x` 对准胸前挂绳相机，右手微抬露出计数窗“1”，触发 `clue_film = true` + `sfx:clue_get`，同时江屿切 `surprised` → `shy`（`S+3, A+1`） |
| `D4-AN5` | 勇气 | `tap` | `look_at` + `serious`（蓄力衔接紧随其后的 `D4-TR` 真相判定） |
| `D5-AN1` | 说出口 | `down` | `nod` + `sad`（终章黄昏强风下温柔凝听） |
| `D5-AN2` | 日记 | `up` | `look_away` + `shy`（坦白自己就是 7 号座位写信人） |
| `D5-AN3` | 日落 | `tap` | `look_at` + `tear_smile`（眼眶蓄泪不落） |
| `D5-AN4` | 最后一张 | `right` | `shy_down`（轻幅）+ `tear_smile` + 镜头推近 `1.20x`（`S+3, A+1`），此时手正持相机（由 Track 1 锁持相机，Track 2 仅叠加头/脸红与推近） |
| `D5-AN5` | 害怕 / 明天 | `down` | `nod` + `tear_smile`（承接全篇最长的 12 秒沉默 `D5-K8`） |

---

### 7.6 舞台定位、缩放与镜头推近（靠近手势）坐标规范

#### 1. 逻辑坐标系与设备适配

- **设计逻辑分辨率**：`1920 × 1080`（16:9 横屏）。PixiJS `StageContainer` 采用等比居中覆盖（Cover 背景 + Fit 安全区角色/UI）策略，底部对话框高度占用 `250 px`（即安全展示区为 `Y ∈ [0, 830]`）。
- **移动端窄屏/超宽屏适配**：以 `1920 × 1080` 为基准自动乘以 `viewportScale = Math.min(vw / 1920, vh / 1080)`；超宽屏（21:9）两侧露出视差背景延展区，角色 X 坐标仍以居中 `1920` 逻辑框为锚。

#### 2. 站位槽位标准坐标表（对应 `# char:<id> pos:<left|center|right>`）

立绘的 Pixi 容器 Pivot（轴心点）默认设定在**模型水平居中、底部对齐基准线（半身模型对应原画 `Y=3850px`，全身模型对应鞋底 `Y=5050px`）**，便于无缝贴合屏幕底部不悬空：

| 槽位模式 | `pos` 参数 | 逻辑 X 坐标 (px / 归一化) | 半身模型 Y 坐标 (基线) | 半身标准缩放 `scale` | 全身模型 Y 坐标 (基线) | 全身远景缩放 `scale` |
|---|---|---|---|---|---|---|
| **单人居中** | `center` | `960 px` (`0.50 W`) | `1160 px`（下探出屏 80px 防抖动露底） | `0.34`（江屿 A）<br>`0.34` + `offsetY:+18`（江屿 B） | `1070 px` | `0.21`（天台远景）<br>`0.28`（公交站近全身撑伞） |
| **双人左侧** | `left` | `540 px` (`0.28 W`) | `1160 px` | `0.32` | `1070 px` | `0.20` |
| **双人右侧** | `right` | `1380 px` (`0.72 W`) | `1160 px` | `0.32` | `1070 px` | `0.20` |
| **双人聚拢（亲密/八卦凑近）** | `left_near` / `right_near` | `660 px` / `1260 px` | `1160 px` | `0.33` | — | — |

> **同屏多角色景深聚焦规则**：当同屏存在 2 名角色（如江屿 + 陈小满，或江屿 + 老周）时，正在说话的角色 `zIndex = 20`、色调维持 `0xFFFFFF`（100% 亮度）、轻微放大至 `scale × 1.02`；听话方 `zIndex = 10`、乘色缓变至 `0xD6D4DE`（轻微压暗 15%，持续 220ms），自然引导玩家视线焦点。

#### 3. 镜头推近（`right` 靠近手势 / `# fx:zoom_in` / `# fx:zoom_out`）数学规范

为确保镜头拉近时画面永远聚焦于江屿的双眼与面部（绝不把头顶裁出画外），缩放变换必须绕**双眼中点世界坐标** $(E_x, E_y) \approx (960,\ 365)$ 执行（即动态调整相机父容器 `CameraRig` 的 `pivot` 与 `position` 均锚定至 $(E_x, E_y)$）：

| 景别层级 | 触发条件 | `CameraRig.scale` | `CameraRig.offsetY` | 背景 `BlurFilter.blur` | 暗角 `Vignette` 强度 | 过渡时长与缓动 |
|---|---|---|---|---|---|---|
| **标准中景 (`1.00x`)** | 默认对话 / `# fx:zoom_out` | `1.00` | `0 px` | `0.0 px` | `0.00` | `450 ms`, `EaseInOutCubic` |
| **轻度靠近 (`1.08x`)** | `right` 手势 `good` 判定 | `1.08` | `+12 px` | `2.5 px` | `0.15` | `320 ms`, `EaseOutCubic`（维持 1.8s 后缓回） |
| **亲密推近 (`1.18x`)** | `right` 手势 `perfect` 判定 / `# fx:zoom_in` | **`1.18`** | `+24 px` | **`5.5 px`** | `0.28` | `380 ms`, `EaseOutQuart`（维持至本段对话结束或 `# fx:zoom_out`） |
| **特写定格 (`1.25x`)** | `D4-AN4` 完美靠近查看相机计数窗“1” / 终章告白 | **`1.25`** | `+65 px`（略下移聚焦胸前相机或面部） | **`7.5 px`** | `0.35` | `420 ms`, `EaseOutCubic` |

> **无障碍选项“减少动态效果”兜底**：若玩家在设置中开启“减少动态效果”，镜头推近最大倍率统一收敛至 `1.05x`（过渡改为纯 300ms 线性渐变），关闭 `# fx:shake` 屏幕抖动与背景强视差位移，保障晕动症玩家舒适游玩。

---

## 8. 配角模型与动画规格

配角定位为“轻量化高表现力”，在控制建模工时与同屏显存的前提下，保证陈小满的喜剧节奏、老周的沧桑厚重感与林老师的干练气场准确落地。

---

### 8.1 陈小满（`xiaoman`）——精简 Live2D（半身）

- **角色特征**：性别固定为男生，阳光微翘短发，白衬衫敞领口，**校服外套系在腰间**（视觉标志），代表色柠檬黄 `#F2C94C`，方波高音、语速快。
- **技术预算**：PSD 画布 `2400 × 3200 px`，导出贴图 **`1024 × 1024 × 1` 张**（低画质可降为 `512 × 512 × 1`）；ArtMesh `≤ 75`、总顶点数 `≤ 5,500`、Clipping Mask `≤ 8`；默认不启用光标视线跟随（节省 CPU），仅在剧情脚本要求时直接用动作控制眼神。

#### 1. 核心参数与简化物理分组

- **共用标准参数**：`ParamAngleX/Y/Z`（±25°）、`ParamBodyAngleX/Y/Z`（±10°）、`ParamBreath`、`ParamEyeLOpen/ROpen`（0~1.3）、`ParamEyeLSmile/RSmile`、`ParamEyeBallX/Y`、`ParamBrowLY/RY`、`ParamBrowLAngle/RAngle`、`ParamMouthForm`（-1~1）、`ParamMouthOpenY`（0~1，口型同步放大系数 `0.95`）。
- **小满专属自定义参数**：
  - `ParamXmArmL` / `ParamXmArmR`（`-10 ~ 10`，控制挥手、拍肩、抱头大幅抬臂）
  - `ParamXmHandPose`（离散 `0..4`：`0`插兜/自然、`1`高举挥手、`2`伸手拍肩、`3`双肘搭栏/凑近八卦、`4`双手抱头崩溃）
  - `ParamXmCheek`（`0~1`，笑疯红晕 / 委屈脸红）、`ParamXmTear`（`0~1`，夸张喜剧泉涌泪花）、`ParamXmShockFX`（`0~1`，额头动漫感惊愕青筋/震惊白瞳切换）
  - 物理输出参数（仅 **3 组轻物理**，各 1 节钟摆）：
    1. `Phys_XmHair` → `ParamXmHair`（短发顶簇与呆毛，长度 `10`，Reaction `0.45s`，Damping `0.76`，轻快弹跳）
    2. `Phys_XmCollar` → `ParamXmCollar`（敞开衬衫领口微动，长度 `9`，Reaction `0.65s`，Damping `0.85`）
    3. `Phys_XmWaistCoat` → `ParamXmWaistCoat`（系在腰间的校服外套双袖摆，长度 `16`，Reaction `0.90s`，Damping `0.84`，动作夸张时跟着摇晃极具识别度）

#### 2. 陈小满全部 6 个表情数值表（对齐设计圣经 10.4）

| Exp ID | 中文名 | `EyeL/ROpen` (Blend) | `EyeSmile` | `BrowLY/RY` | `BrowAngle` | `MouthForm` | `MouthOpenY` (Add) | 特殊参数 | FadeIn / Out (ms) |
|---|---|---|---|---|---|---|---|---|---|
| `xm_grin` | 露齿大笑（默认） | `0.95` (`Mul`) | `0.65` | `0.35 / 0.35` | `0.10` | **`0.90`** | `0.25` | `XmCheek=0.20` | `160 / 200` |
| `xm_shock` | 震惊目瞪口呆 | `1.30` (`Mul`) | `0.00` | `0.95 / 0.95` | `0.00` | `-0.35` | **`0.65`** | `XmShockFX=1.0`, `EyeBallSize=-0.7` | `80 / 200` |
| `xm_smug` | 得意八卦偷笑 | `0.65` (`Mul`) | `0.85` | `-0.10 / 0.45` | `0.35` | `0.75`（猫嘴弧度） | `0.00` | `XmCheek=0.15` | `180 / 220` |
| `xm_pout` | 鼓嘴委屈不满 | `0.82` (`Mul`) | `0.00` | `-0.40 / -0.40` | `0.60` | **`-0.80`** | `0.00` | `XmCheek=0.35` | `160 / 200` |
| `xm_soft` | 难得温柔认真 | `0.90` (`Mul`) | `0.30` | `0.10 / 0.10` | `-0.25` | `0.35` | `0.00` | 全特清零（用于周五鼓励你去天台） | `260 / 260` |
| `xm_cry` | 喜剧式飙泪嚎叫 | `0.00` (`Over`) | `0.90` | `0.40 / 0.40` | `-0.85` | `-0.60` | `0.75` | **`XmTear=1.0`**, `XmCheek=0.60` | `120 / 240` |

#### 3. 陈小满全部 5 个动作 + 新增待机动作详表

| Motion ID | 中文名 | 时长 (s) | 循环 | 轨道 | 核心关键帧时间轴与参数要点 | 默认配合表情 |
|---|---|---|---|---|---|---|
| `xm_idle`（新增） | 活泼待机循环 | `3.2` | 是 | Track 0 | 0.0s(`BodyZ:-1.2, AngleZ:-1.5`) → 1.6s(`BodyZ:+1.4, AngleZ:+1.8, BodyY:+1.2`) → 3.2s 闭环；重心比江屿更有弹性节奏 | `xm_grin` |
| `xm_wave` | 大力招手 | `1.2` | 否 | Track 1 | 0.0s 切 `XmHandPose=1` → 0.2s(`XmArmR:+9.5, BodyZ:-3.5`) → 0.45s/0.75s/0.95s 迅速大振幅挥臂三次 → 1.2s 回自然态 | `xm_grin` |
| `xm_pat` | 伸手拍肩打气 | `1.1` | 否 | Track 1 | 0.0s 切 `XmHandPose=2` → 0.25s 身体前倾(`BodyY:+4.5, XmArmR:+8.0`) → 0.45s/0.70s 向镜头轻拍两下（微震）→ 1.1s 收臂回落（周五礼堂“去吧，不去你会后悔的”） | `xm_soft` / `xm_grin` |
| `xm_lean_in` | 八卦凑近打探 | `1.4` | 否（可保持） | Track 1 | 0.0s 切 `XmHandPose=3` → 0.35s 身体大幅前倾侧歪(`BodyY:+6.0, AngleX:-12, AngleZ:9.0`) + 舞台层临时微放大 `1.07x` → 0.9s 眯眼斜瞄 → 1.4s 保持或回位（周三活动室问“你们俩是不是早就认识？”） | `xm_smug` |
| `xm_laugh` | 拍腿狂笑 | `1.8` | 否 | Track 1 | 0.0s → 0.2s 大幅后仰(`AngleY:+14, BodyY:+5.0`) → 0.5s/0.85s/1.2s 三段高幅点头大笑带动腰间外套剧烈摇晃 → 1.8s 缓平 | `xm_grin` |
| `xm_head_hold` | 双手抱头哀嚎 | `1.5` | 否 | Track 1 | 0.0s 切 `XmHandPose=4` → 0.2s 双臂骤抬抱头(`XmArmL/R:+9.0, AngleY:-14`) → 0.4s~1.1s 快速左右摇头(`AngleX: ±14°` 两次) → 1.5s 垂头叹气（被林老师抓包/冷笑话冷场） | `xm_shock` / `xm_cry` |

---

### 8.2 老周（`zhou`）——精简 Live2D（半身）

- **角色特征**：六十多岁返聘退休语文老师、图书馆管理员；花白整齐短发、深色针织开衫、**鼻梁架一副细框老花镜**、常捧一只泡着红色枸杞的透明玻璃保温杯；代表色茶褐 `#8B6B4A`，三角波低音带微颤音、语速慢。
- **技术预算**：PSD 画布 `2400 × 3200 px`，导出贴图 **`1024 × 1024 × 1` 张**；ArtMesh `≤ 60`、总顶点数 `≤ 4,200`、Clipping Mask `≤ 6`；静态沉稳，不做鼠标视线跟随。

#### 1. 核心参数与极简物理分组

- **标准参数**：`ParamAngleX/Y/Z`（±20°，老年人转头幅度温和）、`ParamBodyAngleX/Y/Z`（±6°）、`ParamBreath`（慢周期 `4.8s`）、`ParamEyeLOpen/ROpen`、`ParamEyeLSmile/RSmile`、`ParamEyeBallX/Y`、`ParamBrowLY/RY`、`ParamBrowLAngle/RAngle`、`ParamMouthForm`、`ParamMouthOpenY`（口型系数 `0.55`）。
- **老周专属参数**：
  - `ParamZhGlassesY`（`-1 ~ 1`，老花镜沿鼻梁下滑与推正位移；`-1` 滑至鼻尖露出镜框上方慈祥目光，`0` 佩戴标准位，`+1` 推高紧贴眉骨）
  - `ParamZhGlassesGlow`（`0 ~ 1`，推眼镜瞬间的镜片斜向白色反光扫过效果）
  - `ParamZhArmR`（`-10 ~ 10`，右手抬起推眼镜或轻抬枸杞茶杯）
  - `ParamZhHandPose`（离散 `0..2`：`0`端着枸杞茶杯、`1`右手食中指推镜框、`2`抚须/轻抬手讲述旧事）
- **物理分组（仅 2 组极简物理，各 1 节）**：
  1. `Phys_ZhGlassesChain` → `ParamZhChain`（镜腿防滑细绳，长度 `14`，Reaction `1.0s`，Damping `0.90`）
  2. `Phys_ZhCollar` → `ParamZhCollar`（针织开衫衣领与微弱茶雾轻飘，长度 `10`，Reaction `1.2s`，Damping `0.92`）

#### 2. 老周全部 4 个表情数值表（对齐设计圣经 10.4）

| Exp ID | 中文名 | `EyeL/ROpen` (Blend) | `EyeSmile` | `BrowLY/RY` | `BrowAngle` | `MouthForm` | `ZhGlassesY` | FadeIn / Out (ms) |
|---|---|---|---|---|---|---|---|---|
| `zh_calm` | 平和淡定（默认） | `0.85` (`Mul`) | `0.15` | `0.00 / 0.00` | `0.00` | `0.10` | `0.00` | `300 / 300` |
| `zh_smile` | 慈祥和蔼笑 | `0.55` (`Mul`) | **`0.85`** | `0.25 / 0.25` | `-0.15` | **`0.72`** | `-0.15` | `320 / 320` |
| `zh_reminisce` | 追忆往事（望远） | `0.70` (`Mul`) | `0.25` | `0.18 / 0.18` | `-0.35` | `0.22` | `-0.25`（镜片微滑，眼神带追思温情） | `400 / 380` |
| `zh_serious` | 语重心长郑重 | `0.92` (`Mul`) | `0.00` | `-0.35 / -0.35` | `0.30` | `-0.28` | **`0.15`**（透过镜片认真叮嘱） | `280 / 280` |

#### 3. 老周全部 3 个动作 + 新增待机动作详表

| Motion ID | 中文名 | 时长 (s) | 循环 | 轨道 | 核心关键帧时间轴与参数要点 | 默认配合表情 |
|---|---|---|---|---|---|---|
| `zh_idle`（新增） | 沉稳待机循环 | `4.8` | 是 | Track 0 | 极舒缓深呼吸节奏，手捧枸杞茶杯随 `ParamBreath` 微幅上下浮动（2px），头微动 `±1.5°` | `zh_calm` |
| `zh_glasses` | 推眼镜 | `1.3` | 否 | Track 1 | 0.0s 切 `ZhHandPose=1` → 0.35s 右手抬至镜梁(`ZhArmR:+8.5`) → 0.55s 轻推眼镜上移(`ZhGlassesY: -0.45 → +0.10`) + 触发镜片反光扫过(`ZhGlassesGlow: 0→1→0`) → 1.3s 缓放下手复持茶杯 | `zh_serious` / `zh_calm` |
| `zh_recall` | 追忆旧事 | `2.2` | 否 | Track 1 | 0.0s → 0.55s 缓缓抬头望向斜上方(`AngleX:-12, AngleY:+9, EyeBallY:+0.45`) 轻叹落肩 → 1.45s 缓慢收回目光轻点一下头 → 2.2s 归正（用于 `D4-CL4` 讲述“日落相机”传说） | `zh_reminisce` |
| `zh_smile` | 慈祥颔首微笑 | `1.5` | 否 | Track 1 | 0.0s → 0.40s 柔和眯眼慢速点头(`AngleY:-7.5, AngleZ:3.0`) → 0.95s 温和抬首，嘴角舒展笑意 → 1.5s 归稳（注意与表情 `zh_smile` 分表索引防重名冲突） | `zh_smile` |

---

### 8.3 林老师（`lin`）——静态立绘 + 程序化呼吸与口型遮罩方案

林老师仅在研学分组、上课抓包小满/主角偷看手机、周五结业式礼堂等少数功能性场景出场。采用 **静态立绘 + 分层局部差分遮罩 + PixiJS 程序化呼吸** 方案，零 Cubism 建模成本、显存占用不足江屿模型的 `1/12`，却能保持与 Live2D 角色同台时毫无割裂感的动态生机。

#### 1. 美术切片资源规范（对齐设计圣经 10.4）

全部切片位于 `public/assets/sprites/lin/`，原图按标准 `1200 × 1800 px`（统一坐标系，差分片严格同尺寸或带精确 `(offsetX, offsetY)` 锚点坐标 JSON）：

| 资源 ID（新增） | 文件名 | 尺寸与内容 | 用途 |
|---|---|---|---|
| `lin_body_base` | `lin_body_base.png` | `1200 × 1800` PNG-32 | 干练西装职业装女教师半身主体（不含可变嘴部与可变眼部区域，底脸保留正常皮肤） |
| `lin_calm`（圣经已有） | `lin_exp_calm.png` | `320 × 260` 局部差分 | 冷静端庄眉眼层（对应 `# exp:lin_calm`） |
| `lin_smile`（圣经已有） | `lin_exp_smile.png` | `320 × 260` 局部差分 | 外冷内热柔和浅笑眉眼层（对应 `# exp:lin_smile`） |
| `lin_eye_blink` | `lin_eye_blink.png` | `320 × 160` 局部遮罩 | 闭眼状态眼睑差分，供程序每 `3.0~6.5s` 闪烁 `140ms` |
| `lin_mouth_close` | `lin_mouth_close.png` | `160 × 110` 局部差分 | 闭嘴态（区分 `calm`/`smile` 可做两套或共用淡雅微抿口型） |
| `lin_mouth_half` | `lin_mouth_half.png` | `160 × 110` 局部差分 | 半张说话态（振幅 `0.15 ~ 0.48`） |
| `lin_mouth_open` | `lin_mouth_open.png` | `160 × 110` 局部差分 | 张口清晰吐字态（振幅 `> 0.48`） |

#### 2. 程序化呼吸、眨眼与口型切换公式（PixiJS 实现）

- **容器层级**：`LinContainer`（锚点位于底部中点 `(600, 1750)`）下挂载 `BodySprite` → `ExpOverlaySprite`（与旧表情做 `200ms` Alpha 交叉淡入）→ `BlinkOverlaySprite` → `MouthOverlaySprite`。
- **呼吸动效（每帧更新）**：
  $$\text{scaleY}(t) = 1.0 + 0.0055 \cdot \sin\left(\frac{2\pi t}{3.8}\right), \quad \text{scaleX}(t) = 1.0 - 0.0020 \cdot \sin\left(\frac{2\pi t}{3.8}\right)$$
  $$y(t) = y_{\text{base}} - 2.2 \cdot \sin\left(\frac{2\pi t}{3.8}\right)$$
  （守恒面积式微缩拉伸，呼吸柔和自然，开启“减少动态效果”时振幅乘 `0.2`。）
- **3 档口型遮罩替换（防抽搐滞回 Hysteresis）**：读取 7.4 节同一套 Tone.js RMS 滤波值 $m(t)$，施加 `85 ms` 最小换帧冷却时间，防口型高频鬼畜：
  - $m(t) < 0.14$ 或处于标点停顿 → 显示 `lin_mouth_close`
  - $0.14 \le m(t) < 0.46$ → 显示 `lin_mouth_half`
  - $m(t) \ge 0.46$ → 显示 `lin_mouth_open`

---

## 9. 性能优化、画质分级与降级方案

### 9.1 性能预算与同屏 2 模型硬上限

根据总览 11.3 与 15 节验收指标（PC `60 fps`、中端手机 `≥ 30 fps`、首屏加载 `< 5 MB`），系统强制规定**同屏最多同时渲染 2 个 Live2D 模型**（常见最大负载组合：**江屿半身/全身 + 陈小满**，或 **江屿 + 老周**；林老师为静态立绘几乎零负载）。

#### 显存（VRAM）、内存与 CPU 单帧预算表

| 资源 / 场景负载项 | PC 高画质 (`High`) | 移动端默认 / 中画质 (`Medium`) | 低端机降级 (`Low`) | 说明 |
|---|---|---|---|---|
| 江屿单模型贴图 VRAM（RGBA8888 解压后） | `2048² × 4B × 2 = 32 MB` | `1024² × 4B × 2 = 8 MB` | `1024² × 4B × 2 = 8 MB` | 贴图分辨率减半，显存骤降 **75%** |
| 配角单模型贴图 VRAM（小满/老周） | `1024² × 4B × 1 = 4 MB` | `1024² × 4B × 1 = 4 MB` | `512² × 4B × 1 = 1 MB` | — |
| Clipping Mask Offscreen Buffer（双模型） | `1024² × 4B × 2 = 8 MB` | `512² × 4B × 2 = 2 MB` | `256² × 4B × 2 = 0.5 MB` | Pixi/Cubism 遮罩离屏画布尺寸随画质下调 |
| **同屏最大双 Live2D 总显存（含双模型+遮罩+背景）** | **≤ 72 MB**（留足余量） | **≤ 28 MB** | **≤ 18 MB** | 安全兼容 2GB/4GB 内存移动设备 WebGL 限制 |
| 同屏双 Live2D CPU 更新耗时（Motion+Physics+Mesh） | `≤ 3.5 ms`（16.6ms 预算内） | `≤ 7.5 ms`（33.3ms 预算内） | `≤ 5.0 ms`（裁物理后） | 保证给 Pixi 粒子、Tone.js 音频与 UI 留出充足算力 |
| 首屏（标题+序章）Live2D 下载体积 | `≤ 2.8 MB`（仅加载已选江屿 A/B 半身 SD 或按需流式加载 HD） | `≤ 1.1 MB` | `≤ 1.1 MB` | 严格保证总首屏 `< 5 MB`（4G < 5 秒进入） |

---

### 9.2 三档画质配置与自动探测规则

前端启动时由 `DeviceProfiler` 探测设备能力并选定默认画质（玩家可在设置菜单手动覆盖）：

- **自动降级为 `Medium`**：满足任一条件——移动端 UA（iOS/Android）、`navigator.deviceMemory ≤ 4`、`navigator.hardwareConcurrency ≤ 4`、或 `gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096`。
- **自动降级为 `Low`**：`deviceMemory ≤ 2`、老旧 WebGL 1 渲染器（如 SwiftShader 软件渲染）、或运行时连续 5 秒统计平均帧率 `< 24 fps` 时弹出温和提示并建议切低画质。

| 配置维度 | 高画质 (`High`) | 中画质 (`Medium`) | 低画质 (`Low`) |
|---|---|---|---|
| 江屿贴图集 | `textures_hd` (`2048 × 2`) | `textures_sd` (`1024 × 2`) | `textures_sd` (`1024 × 2`) |
| 配角贴图集 | `1024 × 1` | `1024 × 1` | `512 × 1` |
| Canvas DPR 上限 | `Math.min(dpr, 2.0)` | `Math.min(dpr, 1.5)` | `1.0` |
| Live2D 渲染帧率上限 | `60 fps` | `30 / 60 fps`（自适应） | `30 fps`（锁定跳帧节电） |
| 物理演算频率与组数 | `60 Hz`，全部 9 组开启 | `30 Hz`，裁剪 **P0** 物理组 | `30 Hz`（或简化正弦替身），裁剪 **P0 + P1 + P2**，仅保留 **P3** 与暴雨伞 |
| 视线跟随更新 | 完整眼球 + 头部每帧更新 | 完整眼球 + 头部每帧更新 | 仅眼球更新（降为 15Hz 插值） |
| 背景滤镜（靠近虚化） | 实时 `BlurFilter`（quality=4） | 低采样 `BlurFilter`（quality=2） | 关闭实时高斯模糊，改用半透明压暗暗角替代 |

---

### 9.3 物理组裁剪优先级表

物理演算占 Live2D CPU 运算约 `30%~40%`。降级时按照第 4.2 节标注的 `P0 → P1 → P2 → P3` 顺序由低到高逐级剥离（前端在加载 `physics3.json` 后按 `PhysicsSetting.Id` 列表在内存中过滤移除对应组即可，**无需模型师单独导出多份物理文件**）：

| 优先级 | 裁剪顺序 | 包含物理组 ID | 停用后的视觉影响 |
|---|---|---|---|
| **P0** | 最先停用（`Medium` 起裁） | `Phys_EyeHighlight`、`Phys_CameraStrap` | 影响微乎其微，高光与挂绳保持静态仍完全自然 |
| **P1** | 中度降级（`Low` 裁） | `Phys_Ahoge`、`Phys_RibbonOrTie`、`Phys_ClothSway` | 减少多点衣褶与呆毛计算，静态服帖不穿帮 |
| **P2** | 重度降级（`Low` 且同屏 2 人时裁） | `Phys_HairSide` + 配角全部物理组 | 配角切为纯骨架动作，把算力 100% 留给江屿 |
| **P3** | **底线保留** | `Phys_HairFront`、`Phys_HairBack`（截断至 1 节）、`Phys_Umbrella`（暴雨专属） | 保住核心标志“海风拂动头发”与“雨中撑伞晃动” |

---

### 9.4 分章预加载与显存防泄漏规范

1. **按章节异步预加载**：
   - 序章自定义完江屿外观（`skin = 'A' | 'B'`）后，**仅下载玩家所选外观**的半身资产，**绝不下载另一套外观**（直接省去 50% 流量与显存）。
   - 进入周四第一章幕间卡时，静默预加载 `jiangyu_{skin}_full`；周五结业式前确保 `full` 已驻留缓存供终章天台远景零延迟使用。
2. **严格显存销毁**：
   - 当配角离场且确认本章后续不再出现（如周五结业式结束后老周/林老师不再登场），调用 `live2dModel.destroy({ children: true, texture: true, baseTexture: true })` 并主动触发 `app.renderer.textureGC.run()`，彻底释放 WebGL 纹理句柄。
   - **切忌重复加载共用动作文件**：`shared/jiangyu/motions/*.motion3.json` 与 `expressions/*.exp3.json` 解析后的 JSON 对象在前端 `AssetCache` 中全局单例缓存，切换半身/全身模型时零重复网络请求。

---

## 10. 制作管线、工时估算与模型验收检查表

### 10.1 端到端协作管线（衔接总览 12 周排期）

```mermaid
flowchart LR
    W1["W1~W2 预制作\n原画设定定稿 + PSD 分件规范签核"] --> W3["W3~W4 白模联调\n简易占位模型 + 61参数空壳跑通\nInk/Track0~4/口型/视线管线"]
    W3 --> W5["W5~W7 主力生产\n江屿 A 半身+全身建模\n11 表情 + 23 动作 + 物理调优"]
    W5 --> W8["W8 外观 B 与配角\n江屿 B 绑定（100%复用 A 动作）\n陈小满 + 老周精简模型 + 林老师切片"]
    W8 --> W9["W9 整合精修\n全场景风力联调 + 暴雨撑伞掩码\n贴图 SD 降级打包 + 双端压测"]
    W9 --> W10["W10~W12 验收发布\n22 项 QA Checklist 全过\n真机 30/60fps 达标上线"]
```

---

### 10.2 详细工时估算表（精确至人日）

| 资产模块 | 原画 / 拆分师 (人日) | Live2D 绑定与动画师 (人日) | 前端动画程序 (人日) | 合计人日 | 风险控制备注 |
|---|---|---|---|---|---|
| 江屿 A 半身主模型（含 61 参数 + 9 物理组 + 11 表情） | `4.5` | `8.0` | — | `12.5` | 优先级最高，须先跑通全部规范 |
| 江屿共用 23 套动作（`motion3` 精修 + UserData） | — | `7.5` | — | `7.5` | 一次制作，A/B 半身与全身 4 套模型全复用 |
| 江屿 A 全身变体（基于半身延展腿鞋 + 透明伞 + `umbrella_hold`） | `2.5` | `3.5` | — | `6.0` | 复用半身全部头部与上身网格，显著压缩工时 |
| 江屿 B 半身 + 全身变体（含长发/百褶裙物理调优与动作复测） | `5.5` | `7.5` | — | `13.0` | **应急缓冲项**：若排期吃紧，可先用 A 全量封版，B 作为首周热更新包无缝上线（见总览 14 节风险对策） |
| 陈小满精简 Live2D（半身 + 6 表情 + 6 动作含 `xm_idle`） | `2.0` | `4.0` | — | `6.0` | 精简网格与 3 物理组 |
| 老周精简 Live2D（半身 + 4 表情 + 4 动作含 `zh_idle`） | `1.5` | `2.5` | — | `4.0` | 极简 2 物理组 |
| 林老师静态立绘 + 表情/口型/眨眼差分切片 | `1.0` | `0.0` | `0.5` | `1.5` | 最高性价比方案 |
| 前端运行时控制系统（Track 0~4 / 眨眼 / 视线 / 口型 / 风力 / 撑伞掩码 / 降级器） | — | — | `8.5` | `8.5` | W3~W4 用占位壳并行搭建，不阻塞美术 |
| **总计** | **`17.0 人日`** | **`33.0 人日`** | **`9.0 人日`** | **`59.0 人日`** | **1 名原画 + 1 名 Live2D 师 + 1 名程序约 6~7 周量产窗口内完全可交付** |

---

### 10.3 模型与动画验收检查表（QA / TA Checklist）

每套模型合入主干前必须由**模型师自检 + 技术美术复检 + 程序真机联调**逐项打勾通过，任意 **阻断项（P0）** 不通过直接打回修改：

#### A. 文件结构与 SDK 导出合规（P0）
- [ ] **A1**：`.moc3` 确认为 Cubism 4.2（v4）兼容格式，无 Cubism 5 独占特性报错，在 `pixi-live2d-display` (Chrome/Safari/移动端 WebView) 零控制台 Error 正常渲染。
- [ ] **A2**：全部文件名严格小写/约定大小写、无中文无空格；`textures_hd`（2048）与 `textures_sd`（1024）路径均存在且 UV 100% 对齐无偏移。
- [ ] **A3**：`.model3.json` 已正确注册 `EyeBlink` 与 `LipSync` 参数分组；`pose3.json` 手臂/道具互斥组配置完整。
- [ ] **A4**：江屿 `expressions/` 确为 11 个（对齐圣经 10.2），`motions/` 确为 23 个（对齐圣经 10.3 含 `nod`、`think`）；`tear_smile`（表情/动作）与 `zh_smile`（表情/动作）分表调用互不冲突。

#### B. 画布、网格、贴图与像素溢出检查（P0）
- [ ] **B1**：ArtMesh 数、总顶点数、多边形数、变形器嵌套层数（≤4）与 Clipping Mask 数均处于第 1.2 节预算红线以内。
- [ ] **B2**：**像素溢出与切边测试**：将角色置于纯深色（`#101018`）与纯浅色（`#F5F5F5`）背景分别检查——所有图层边缘无白边、黑边、半透脏像素及贴图边缘渗色（Atlas Margin ≥ 10px）。
- [ ] **B3**：**Premultiplied Alpha 校验**：导出设置为 Straight Alpha（与 PixiJS 加载管线一致），半透明透明伞面、腮红、眼泪、阴暗阴影无发灰发黑现象。
- [ ] **B4**：半身模型（`half`）底边完整，在执行 `# fx:shake` 剧烈抖动或 `zoom_in` 1.25x 时，画面底部绝不露出截断悬空边。

#### C. 极角压力测试与穿模排查（P0）
- [ ] **C1**：**八角极值测试**：同时将 `ParamAngleX = ±30`、`ParamAngleY = ±30`、`ParamAngleZ = ±30` 推至满值——耳朵不脱落、颈部上下不断开露白、发际线与后颈不露透明空洞、面部阴影与腮红不飘出脸廓。
- [ ] **C2**：**五官极限叠加测试**：在 `surprised`（`EyeOpen=1.24`）+ `EyeBallX/Y = (±1, ±1)` 下虹膜无边缘锯齿或露缝；在 `laugh`（`MouthForm=1, MouthOpenY=1`）与 `sad`（`MouthForm=-1, MouthOpenY=0.6`）下牙齿/舌头绝不穿出唇线。
- [ ] **C3**：**全部 8 套手型切换穿模测试**：遍历 `ParamHandPoseL/R = 0..7`，任何两套手臂绝不同时残留叠影；举相机时胸前挂绳态自动隐去，无“同时出现两台相机”的重大穿帮。
- [ ] **C4**：**道具特写清晰度测试**：在 `D4-AN4` 镜头推近 `1.25x` 时，相机背面计数窗数字“1”（`Prop_Camera_Counter`）清晰锐利可辨认（即使在移动端 1024 贴图档也能一眼看清）。
- [ ] **C5**：**暴雨撑伞掩码测试（`full`）**：在 `umbrella_hold` 状态下依次触发全部 5 种锚点反应动作（`look_at`/`think`/`nod`/`laugh_soft`/`shy_down`/`interrupted`/`awkward_smile`）及 `hesitate_fingers`、`tear_smile`，全程左手稳持雨伞绝不消失、不移位、不穿头。

#### D. 物理稳定与强风极限测试（P1）
- [ ] **D1**：在静止状态静置 5 秒，所有 9 组物理残余抖动均收敛 `< 0.01`，无自激抽搐。
- [ ] **D2**：注入终章强晚风（`WindX = +1.05`）与周四暴雨斜风（`WindX = -0.95, WindY = -0.12`），持续运行 30 秒——头发与百褶裙/衣摆流畅飘扬不撕裂网格、B 版裙摆不翻卷走光、前发不露出光头补画缝。

#### E. 江屿 A / B 跨外观复用一致性验收（P0）
- [ ] **E1**：将全部 11 个 `.exp3.json` 与 23 个 `.motion3.json` **不经任何修改**分别挂载到 `jiangyu_a_half`、`jiangyu_a_full`、`jiangyu_b_half`、`jiangyu_b_full` 逐一播放，零缺失参数警告、零动作错位。
- [ ] **E2**：在 `camera_raise` 尾帧对比 A 与 B 的截图叠加——相机取景器均准确对准右眼，偏离不超过 `±20 px`。
- [ ] **E3**：在 `center` 站位执行 `zoom_in` 1.18x 对比 A 与 B 截图——双眼中点均稳定落于画面黄金焦点区，头顶留白安全不裁切。

#### F. 运行时交互、延迟、性能与无障碍验收（P0/P1）
- [ ] **F1**：**反应延迟验收**：实测玩家手势松手确认到 Track 2 动作首帧可见耗时 `≤ 100 ms`（通过 Chrome Performance Timeline 抓帧验证）。
- [ ] **F2**：**口型与眨眼协同验证**：说话音播放时 `ParamMouthOpenY` 灵动起伏，遇到 `……` 省略号与括号内心独白立即干净闭口；在 `laugh` 表情下自动眨眼完全静音不穿帮；调低音量至 0 后口型依然正常工作。
- [ ] **F3**：**半身 ↔ 全身切换验证**：进入与离开周四公交站及天台远景时，无白屏闪烁、无表情状态丢失、无内存泄漏（连续来回切换 20 次，Chrome Memory Snapshot Heap 与 GPU 显存增长 `< 5%`）。
- [ ] **F4**：**性能达标验证**：PC（中端独显/核显）同屏江屿+陈小满稳定 `60 fps`；中端手机（如 Snapdragon 7 系 / iPhone 12 同级）`Medium` 档稳定 `≥ 30 fps`；开启“减少动态效果”后风力/镜头推近/呼吸幅度均正确收敛。

---

## 11. 附录：新增资源编号

以下资源编号是在严格遵守 [00_设计圣经.md](00_设计圣经.md) 第 10 节命名规则的基础上，为满足 Live2D 引擎运行与工程落盘所补充的新增编号（原设计圣经已列出的编号不重复罗列，包括 10.3 中已明确标注新增的江屿动作 `nod` 与 `think`）：

| 类别 | 新增编号 | 归属角色 / 模块 | 用途说明 |
|---|---|---|---|
| **配角动作 (`motion`)** | `xm_idle` | 陈小满 (`xiaoman`) | 陈小满 Track 0 常驻呼吸待机循环（补齐设计圣经 10.4 仅列 5 个触发动作、缺省待机循环的工程刚需） |
| **配角动作 (`motion`)** | `zh_idle` | 老周 (`zhou`) | 老周 Track 0 常驻呼吸待机循环（同上，端枸杞茶杯温和待机） |
| **模型资产包 ID** | `jiangyu_a_half` / `jiangyu_a_full` | 江屿外观 A | 区分半身主模型与全身变体（天台远景 + 雨中撑伞共用）的文件包根目录 ID |
| **模型资产包 ID** | `jiangyu_b_half` / `jiangyu_b_full` | 江屿外观 B | 同上，女生外观半身主模型与全身变体根目录 ID |
| **模型资产包 ID** | `xiaoman_half` / `zhou_half` | 陈小满 / 老周 | 配角精简 Live2D 模型包根目录 ID |
| **静态立绘差分切片 (`sprite`)** | `lin_body_base`、`lin_eye_blink`、`lin_mouth_close`、`lin_mouth_half`、`lin_mouth_open` | 林老师 (`lin`) | 配合设计圣经 10.4 的 `lin_calm` / `lin_smile`，用于程序化眨眼与 3 档说话音口型遮罩替换 |
| **舞台站位扩展槽位 (`pos`)** | `left_near` / `right_near` | 舞台定位系统 | 可选扩展槽位（用于小满 `xm_lean_in` 八卦凑近等双人聚拢构图；兼容圣经 11 节原有 `left`/`center`/`right`） |
