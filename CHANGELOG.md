# 版本日志

记录每次改版做了什么、为什么改、怎么验证、怎么退回。**每次动手前后各更新一次**（改动前写"计划"，完成后补结果），方便定位是哪一版引入的问题。

## 版本号规则

- `0.2.x`：修 bug、调样式、改文案，不动结构
- `0.minor.0`：新增页面、模块、交互效果
- 大改版（换布局体系、升级依赖大版本）单独记一条，并在标题注明

## 每次必须写清的四件事

1. **动了哪些文件**（完整路径，新增/修改/删除分开标）
2. **为什么改**（对应哪个需求或哪个报错）
3. **怎么验证的**（跑了什么命令、看了哪几个页面/宽度、结果如何）
4. **怎么退回**（git 命令，或备份文件名）

## 回档方法

### 方式一：git（推荐，需要一次性初始化）

```powershell
cd "C:\Users\r1732\Desktop\作业\大创\网站"
git init
git add -A
git commit -m "v0.2.0 基线"
git tag v0.2.0
```

之后每次改版：`git add -A` → `git commit -m "v0.3.0 首页视差"` → `git tag v0.3.0`。

- 只是想看看旧版：`git switch --detach v0.2.0`，看完 `git switch -` 回来
- 确定退回：`git reset --hard v0.2.0`（会丢弃未提交改动，先 commit 或 stash）
- 想知道某文件哪版改的：`git log -p -- src/modules/home/pages/HomePage.vue`

### 方式二：不使用 git，改版前压缩备份

```powershell
cd "C:\Users\r1732\Desktop\作业\大创\网站"
New-Item -ItemType Directory -Force 备份 | Out-Null
Compress-Archive -Path src,package.json,vite.config.js,index.html -DestinationPath "备份\src-$(Get-Date -Format yyyyMMdd-HHmmss).zip"
```

`备份/` 目录不要提交进 git，也不要部署。

---

## 记录

### v0.2.0 — 2026-11-30 — 项目基线（starter 原样）

- **动了什么**
  - 新增（整包）：从 `zhihutongxin-vue-starter-v0.2.zip` 解压全部文件到 `网站/`，未改任何源码
  - 新增：`CHANGELOG.md`（本文件）、`AGENTS.md`（开发规范）
  - 保留：`scale.js`、`test.js`（早期纯 HTML 版的量表草稿，**未接入构建**，与 Vue 项目无关）
- **为什么**：把正式项目落地到 `网站/`，建立可回档的基线
- **怎么验证**
  - `npm install` → 36 个包
  - `npm run build` → 通过，528ms，dist 100.59 kB JS / 3.86 kB CSS
  - `npm run dev` / `npm run preview` → 200
  - 无头 Edge 实测 `/`、`/screening`、`/education`、`/referral`、`/does-not-exist`：390×844 与 1280×900 下 0 控制台报错、0 异常、无横向溢出；未知路径回落首页
  - 停用 education 插件后重建：导航 4→3 项，`/education` 回落首页，无报错
- **已知问题**（未修，留待后续）
  - 无 `.gitignore`、无测试、无 lint
  - 首页 h1 在 390px 下把"节奏。"挤成单字换行
  - 导航高亮只认精确路径，无 `aria-current`
  - 首页功能卡用 `<button>` 而非 `RouterLink`，不能新标签打开
  - 科普文案硬编码在 `EducationPage.vue`（阶段三前必须抽到 data 文件）
  - 停用插件的代码仍会被打包（`enabled` 仅运行时过滤）
- **回退**：无改动，删除 `网站/` 内文件重新解压 zip 即可

### v0.3.0 — 2026-11-30 — 首页星空场景（暮色星野）

- **动了什么**
  - 新增：`src/styles/tokens.css`（夜蓝/暖沙/雾紫配色、缓动曲线变量）
  - 新增：`src/modules/home/pages/HomePage.vue` 整页重写（原卡片首页已被替换）
  - 修改：`src/App.vue`——按 `route.meta.immersive` 切换壳层，首页隐掉顶栏与页脚
  - 修改：`src/styles/global.css`——末尾追加两行沉浸式覆盖（`.site-shell.is-immersive`、`.main-content.is-immersive`）
  - 修改：`src/main.js`——引入 tokens.css
  - 修改：四个模块 `index.js`——插件描述符新增 `summary` 字段；home 路由加 `meta: { immersive: true }`（未破坏原有 id/name/enabled/routes 约定）
  - 修改：`package.json` 0.2.0→0.3.0，页脚文案 V0.2→V0.3
- **为什么**：用户要求"纯尝试"，做星空场景 + 开场揭幕 + 悬停菜单 + 滚动叙事；桌面全量、手机降级
- **实现内容**
  - 开场：固定幕层 `curtain` 向上滑走（0.45s 延迟，1.1s），星星、标题、正文按 0.15–0.2s 阶梯入场
  - 场景：`position: fixed` 全屏天空舞台（双层 `radial-gradient` 星点 + 两个模糊星云 + 极低对比地平线 SVG），滚动到哪都在同一片天
  - 视差：`animation-timeline: scroll(root)`，远层 -90px、近层 -240px，仅 ≥900px 且未开启减弱动效时生效
  - 滚动叙事：§01 数据（2000 万 / 6.4% / 10%，IntersectionObserver 触发计数）、§02 三张 `sticky` 卡片叠层上拉（看不懂 / 不知道去哪看 / 来不及）、§03 三模块入口、§04 结尾 CTA
  - 悬停菜单：导航变成星空里的四个星点，SVG 折线相连；悬停/键盘聚焦时星点放大发光、弹出玻璃卡片（模块名 + `summary` + 进入）
  - 桌面细节：跟随鼠标的柔光（pointermove + rAF 节流）；手机端隐藏该层
  - 手机降级：导航变单行可横滑胶囊、隐藏星座线与弹层、叠层卡片改普通流、字号与间距收紧、关闭视差与鼠标光
  - 无障碍：`prefers-reduced-motion: reduce` 下关闭幕布、动画与过渡；`focus-visible` 可见焦点
- **怎么验证**
  - `npm run build` → 通过，527ms，19.77 kB CSS / 105.64 kB JS
  - 无头 Edge 1280×900 + 390×844：四条路由 0 控制台报错、0 异常；首页滚动无横向滚动（390/1280）
  - 滚到 §01 后计数为 `2000 | 6.4 | 10`（桌面与手机均确认）
  - 悬停第二个星点，弹层可见（截图确认）；`panelVisible` 读取时机早于过渡，属测试误报
  - 视差实测：`scrollY=1200` 时 `.depth-near` 的 `transform` 为 `translateY(-100px)`，`animation-timeline` 为 `scroll(root)`
  - `prefers-reduced-motion: reduce` 下 `.curtain` 为 `display:none`，星点 `animation-name: none`
  - 其余三页布局与 v0.2.0 一致（顶栏导航 4 项、无溢出）
- **已知问题 / 遗留**
  - 计数依赖 IntersectionObserver；无头截图不产生帧时会停在 0，真实滚动正常
  - 手机端导航为横滑，"就医指导"只露出半截，暂无左右渐隐提示
  - 星点密度、星云强度、结尾留白偏大，待视觉微调
  - 叠层卡片在手机上改为普通流，未做替代动效
  - 尚未做 `src/core/layouts/`（沉浸式判断暂放在 App.vue + route.meta）
  - 仍无 `.gitignore`、无测试、无 lint；`scale.js`/`test.js` 仍未接入
- **回退**：`git reset --hard v0.2.0`（若已建仓）；或删除本版新增文件、还原 `App.vue`/`main.js`/`global.css`/四个 `index.js`/`package.json`

---

### v0.3.1 — 2026-11-30 — 一键启动脚本（修复"打不开"）

- **动了什么**
  - 新增：根目录 `启动网站.bat`（GBK 编码，双击运行；检查 Node、缺依赖时自动 `npm install`、启动 5180 端口并自动开浏览器）
  - 修改：`package.json` 新增 `start` 脚本（`vite --port 5180 --strictPort --open`），版本 0.3.0→0.3.1
  - 修改：`README.md` 顶部改写"怎么打开"，明确**不要双击 index.html**
- **为什么**：反馈"打不开"。排查结论：代码本身无错误——`npm run dev` 在 5173 正常返回 200，页面 0 报错；问题出在打开方式（直接双击 `index.html` 会得到空白页，Vite 项目必须走本地服务器）
- **怎么验证**
  - `npm run dev`（127.0.0.1:5173）返回 200，`http://localhost:5173` 与 `127.0.0.1` 均可访问
  - 用临时副本（去掉自动开浏览器那行）实测 bat 逻辑：5180 启动成功、返回 200，随后清理临时文件并关闭服务
  - 未实测 `--open` 自动开浏览器（避免在用户桌面弹窗），Vite 标准参数
- **已知问题 / 遗留**
  - 5180 被占用时会直接报错退出（`--strictPort`），需要手动改端口或关闭占用程序
  - 关闭黑窗口会停止服务，这是预期行为
- **回退**：删除 `启动网站.bat`，还原 `package.json` 的 scripts 与版本号

---

### v0.3.2 — 2026-11-30 — 去掉小字小标题，放大顶部导航

- **动了什么**
  - 删除（模板与样式一并删）：首页眼睛标 `kicker`、导航下方提示 `masthead-note`、三处章节小标 `act-kicker`（01/02/03）、三个数字下的说明 `stat-note`、数据来源 `source-note`、模块卡小标签 `module-tag` 与 `tagline`、结尾导语 `ending-lede`、悬停面板说明 `con-panel em`
  - 删除：四个模块 `index.js` 的 `summary` 字段（已无使用处）
  - 修改：模块卡改为「模块名（30px）+ 进入模块 →」，卡片最小高 150px
  - 放大导航：品牌 15→18px、星点 6→9px（品牌点 8→10px）、文字 12.5→15px 且不透明度 .55→.72、导航高 148→168px、星座区 120→136px、悬停面板字 13→15px
  - 手机导航：由横滑单行改为 **2×2 网格**，字号 14px、点 7px、内边距加大，四项全部可见
  - 保留：结尾仅一行免责声明（AGENTS.md 要求"筛查不等于诊断"）
- **为什么**：反馈"把小字、说明性小字、小标题去掉；顶部导航放大"
- **怎么验证**
  - `npm run build` → 通过，18.81 kB CSS / 104.32 kB JS
  - 1280×900 与 390×844 截图逐屏确认：小字已移除，无遮挡、无横向滚动；数字计数仍为 2000 / 6.4 / 10
  - 悬停面板仍可用（名称 + 进入）；控制台 0 报错
- **已知问题 / 遗留**
  - 章节间距因内容变短显得更大，后续可整体压缩 17vh 内边距
  - 手机导航两行约占 120px，滚动时占位略多
- **回退**：`git reset --hard v0.3.1`（若已建仓），或按本条目反向恢复

---

### v0.4.0 — 2026-11-30 — 四幕水彩场景背景（星空→云层→晨光→雾山）

- **动了什么**
  - 新增：`src/shared/components/SpaceBackground.vue`（固定全屏背景组件：Canvas 星点 + 鼠标视差 + 滚动场景权重）
  - 新增：`src/styles/space-background.css`（图层布局、云、晨光、山脊剪影、雾带、纸张噪点、移动端与减弱动效）
  - 新增：`src/config/scenes.js`（场景区间、视差强度、素材槽位；图到位后只改这里）
  - 修改：`src/modules/home/pages/HomePage.vue`——删除旧 CSS 星空/星云/地平线/鼠标光及其 6 段动画与移动端降级，改为挂载 `<SpaceBackground />`；五个 section 加 `data-scene-anchor`
  - 修改：`package.json` 0.3.2→0.4.0，页脚 V0.3→V0.4
- **为什么**：按需求实现"星空 → 云层过场 → 大气晨光 → 雾山"的连续滚动场景，桌面全量、手机降级
- **实现要点**
  - 滚动进度以 DOM 锚点计算为 0–4 的连续值，四幕权重用 smoothstep 交叉，同一帧驱动 CSS 层与 Canvas，避免断层
  - Canvas：单画布，DPR 上限 2，桌面 260 颗 / 手机 90 颗，三档深度视差（8/15/28px），正弦闪烁，近景用离屏光晕精灵
  - 鼠标视差：目标值为归一化指针 × 层系数，按时间常数 0.15s 的指数缓动回中；文字与按钮不参与
  - 云层：左右两团各自从屏外推入（位移随进入进度单调），峰值在数字章，退场与晨光交叠
  - 晨光：宽椭圆暖光 + 山后太阳光晕，随雾山出现才点亮
  - 山脊：三层 clip-path 剪影（远/中/近），视差 8/14/22px，桌面渐次模糊；手机改用更少顶点的剪影 + 更大模糊
  - 纸张肌理：SVG feTurbulence 数据 URI，soft-light 5%
  - 手机：无鼠标视差，星点减量，云/山模糊减小，导航 2×2
  - 减弱动效：关闭闪烁与视差，场景仍随滚动切换
- **怎么验证**
  - `npm run build` → 通过，19.33 kB CSS / 110.10 kB JS
  - 无头 Edge 1280×900：首屏 / 云层 / 晨光 / 雾山 / 结尾逐屏截图，权重读数符合预期（星 1→0、云 0.99→0、晨光 0.95、山 1.00）
  - 鼠标移到右上：星云位移 -3.9 / +2.3px，标题 top 恒为 434.6（前景不动）；回中后位移归 0
  - 缩放到 700px @2x：画布 1400×1400，未模糊
  - `prefers-reduced-motion: reduce`：鼠标移动位移恒为 0
  - 390×844：无横向滚动，手机山脊无锯齿
  - 四条路由控制台 0 报错、0 异常
- **已知问题 / 遗留**
  - 云与山是渐变 + clip-path 的代码近似，等手绘素材替换；`scenes.js` 已留 9 个素材槽位与接入示例
  - 桌面导航背景为透明渐变，内容滚到顶部时会透出（旧问题，未处理）
  - 云层过场只覆盖约一屏滚动，若想更慢可拉宽 `ranges.cloud`
  - 场景权重按 section 锚点计算，改动 section 数量/顺序需同步更新 0–4 的区间
- **回退**：`git reset --hard v0.3.2`（若已建仓）；或删除三个新文件、还原 HomePage 的旧星空段

---

### v0.4.1 — 2026-11-30 — 接入第一张水彩素材（星空）

- **动了什么**
  - 新增：`src/assets/images/scenes/star-nebula.webp`（1672×941，303 KB）与 `star-nebula@sm.webp`（1100×619，113 KB）
  - 修改：`src/config/scenes.js`——import 两张图，按 `(max-width: 899px)` 选用桌面/手机版，填入 `art.nebula`
  - 修改：`SpaceBackground.vue`——检测到实拍素材时，Canvas 星点数 260→130（手机 90→46）、亮度 ×0.62、光晕 ×0.32，避免与原图星点重复
  - 修改：`space-background.css`——`.sb-nebula.is-art` 加 `brightness(0.55) saturate(0.92)` 保证白字对比，`inset: -3%` 留视差出血
- **为什么**：用户提供水彩星空底图（原文件 3.0 MB PNG，1672×941，无透明），替换代码版星云
- **做法**：本机无 Pillow/ImageMagick/ffmpeg，用 `python -m http.server` + 无头 Edge 的 canvas `toDataURL('image/webp')` 转码并缩放，未新增依赖
- **怎么验证**
  - 构建产物出现两张 webp（309.84 kB / 115.34 kB），`npm run build` 通过
  - 1280×900 与 390×844 首屏截图：水彩肌理、纸纹、白字可读；手机加载 @sm 版本
  - 云层/晨光/雾山四幕过渡无断层，权重读数不变
- **已知问题 / 遗留**
  - 原图自带密集星点，与 Canvas 星点并存，已降数量与亮度，仍比纯代码版密
  - 桌面/手机图片在模块加载时选定，运行中拖动改变窗口宽度不会切换
  - 其余 8 个素材槽位仍走代码版（云 ×2、大气、山 ×3、雾、纸纹）
- **回退**：把 `scenes.js` 的 `art.nebula` 改回 `null`，并删除两张 webp

---

### v0.4.2 — 2026-11-30 — 接入全部水彩素材

- **动了什么**
  - 新增 8 组素材（桌面 + @sm 各一份，WebP 带透明通道）：`atmosphere`、`cloud-left`、`cloud-right`、`mist`、`mountain-far/mid/near`、`paper-grain`
  - 修改：`scenes.js`——全部槽位接入，新增 `pick(desktop, mobile)` 按 `max-width: 899px` 选图
  - 修改：`SpaceBackground.vue`——按素材存在与否调整各层透明度上限：云 0.66（手机 0.52）、大气 0.92、山 0.96、雾 0.50/0.34、太阳 0.45；云层位移改为 `-0.62 → -0.18` / `0.62 → 0.18` 屏宽，保留中间缝隙；纸纹加 `is-art` 类
  - 修改：`space-background.css`——各层 `is-art` 规则：云 `cover` + `brightness(1.02)`（手机 `auto 100%` 左右对齐 + 0.88）、大气 `cover` + 0.6、山脊 `cover` + 底部对齐、雾 `100% 100%` + 0.85、纸纹 `cover` + soft-light 0.32；手机山脊高度 68/60/52vh
  - 修改：`HomePage.vue`——结尾免责小字加暗色投影，避免压在亮山上看不清
- **为什么**：用户提供的 9 张水彩图全部到位（其中 1 张为重复的晨光变体，未接入）
- **做法**：沿用上一版的无依赖转码链路（`python -m http.server` + 无头 Edge canvas → WebP），保留 alpha；桌面按原宽、手机 1100–1200 宽
- **怎么验证**
  - `npm run build` 通过；dist 内桌面 webp 9 个共 1,903 KB，手机 9 个共 732 KB
  - 1280×900 五幕 + 390×844 三幕截图逐张确认：云从两侧进入且中间留缝、晨光—山脊—雾层次成立、免责小字可读、无横向滚动
  - 控制台 0 报错
- **已知问题 / 遗留**
  - 手机云层仍偏亮（靠 0.52 透明度 + 0.88 亮度压住），可再调
  - `atmosphere` 图自带远山，与独立山层叠加后层次更多，若嫌重复可换用未接入的 `4839b10f…png` 变体
  - 桌面素材合计 1.9 MB，超过最初 2 MB 预算以内（未超），雾带 389 KB 最大，后续可压
  - 图片在模块加载时按窗口宽度选定，运行中缩放不切换
- **回退**：`git reset --hard v0.4.1`（若已建仓），或把 `scenes.js` 各槽位改回 `null`

---

### v0.4.3 — 2026-11-30 — 星空增强：星团、更亮的闪烁、恒星色温

- **动了什么**
  - 修改：`SpaceBackground.vue`
    - 星点数量：桌面 130→250、手机 46→120（另加星团成员）
    - 新增星团：桌面 4 个 / 手机 3 个，高斯分布聚簇，每个 42–70 颗（手机 26–43），中心带一层淡蓝紫晕光
    - 晕光用离屏画布 `buildHaze()` 预渲染一次，每帧只 `drawImage`，不吃渐变性能
    - 恒星色温五档：`#b6d0ff` 蓝白 / `#e6efff` 白 / `#fff2d6` 暖白 / `#ffd39c` 金 / `#ffb489` 橙
    - 闪烁曲线改为 `0.34 + 0.66·pow(0.5+0.5sin, 1.7)`——更亮、峰值更尖，接近"闪"
    - 近景光晕 10r→12r、透明度 0.95；近景亮星在峰值时画短十字光芒（臂长 2.6–5.6r，透明度 0.42，较上一版更克制）
    - 星团中心限制在屏幕上方 5–53% 高度，避免压住标题
- **为什么**：反馈"星星太少、太暗淡、颜色要不一样，想要星团和更亮的闪光"
- **怎么验证**
  - `npm run build` 通过，112.86 kB JS（+1.7 kB）
  - 1280×900 与 390×844 首屏截图：星团、冷暖色差、亮星光芒均可见，正文仍清晰
  - 五幕与手机三幕截图无回归，控制台 0 报错
- **已知问题 / 遗留**
  - 桌面星点总数约 470，低于 900px 宽约 225；低端安卓可能掉帧，需要时按 `fieldCount` 下调
  - 星团位置每次刷新随机（若要固定，可在 `buildStars` 里加固定种子）
- **回退**：`git reset --hard v0.4.2`（若已建仓）

---

### v0.4.4 — 2026-11-30 — 鼠标视差增强、穿云下落、星芒与星团微调

- **动了什么**
  - 修改：`src/config/scenes.js`——`parallax` 各层约 ×1.6（nebula 8→13、starFar 16→26、starMid 30→48、starNear 54→86、cloud 48→76、dawn 20→32、ridgeFar 16→26、ridgeMid 28→45、ridgeNear 44→70、mist 30→48）；`ranges.cloud.out` 1.75/2.35→2.05/2.65
  - 修改：`src/shared/components/SpaceBackground.vue`
    - 云层保留「左右两侧推入」（-0.58→-0.16 屏宽），进入时叠加轻微上浮；退出改为持续上移 1.55 屏高并放大到约 1.22；透明度衰减延后到 s2.05 才开始，让云在上移过程中保持可见 → 「从宇宙坠入、穿过云层到近地面」
    - `cloudMax` 桌面 0.66→0.78、手机 0.52→0.60
    - 十字光芒臂长 1.4–3.0r → 0.9–1.9r，透明度 0.38→0.34
    - 星团成员 dim 0.58→0.46、亮星比例 0.22→0.14、星团晕光 0.11/0.055→0.08/0.04
  - 修改：`src/styles/space-background.css`——云层加「内边 + 底部」渐隐遮罩（`mask-composite: intersect`），消除云块上移时露出的硬边/矩形
  - 修改：`package.json` 0.4.3→0.4.4
- **为什么**：用户三点反馈——① 鼠标晃动再多一点；② 云要向上移动消失，像从宇宙坠入地球、穿过云到近地面；③ 星芒短一点，星团比散星更暗
- **怎么验证**
  - `npm run build` 通过，20.85 kB CSS / 113.01 kB JS
  - 无头 Edge 1280×900 + 390×844 实测首页滚动 0–1：云层从两侧推入（x 约 ±592→±205px / ±174→±62px）并轻微上浮，随后 y 升至 −1.55vh，约 s≈2.4 后离场；峰值不透明度 0.78 / 0.60；进入、遮蔽、上移三段截图均无硬边、无矩形
  - 鼠标移到右上：nebula −11.3px、ridge −61px、cloud −66px（改前约 8 / 44 / 48）；回中归零
  - 四条路由控制台 0 报错、0 异常
- **已知问题 / 遗留**
  - 云层横向推入时内边会进入画面，靠「内边 + 底部」渐隐遮罩软化；若再加大推入幅度，需同步加宽遮罩，否则会重新出现硬边
  - 手机端云层底部渐隐会让最下方约 1/6 屏略薄，属预期
- **回退**：`git reset --hard v0.4.3`（若已建仓）；或按本条反向恢复三处改动

---

### v0.5.0 — 2026-11-30 — 后端与内容管理系统（Express + SQLite + 控制端）

- **动了什么**
  - 新增（后端）：`server/app.js`、`config.js`、`index.js`、`db/{database.js,schema.sql,seed.js}`、`routes/{index,auth,articles,adminArticles,uploads,importDocx}.js`、`middleware/auth.js`、`services/{authService,articleService}.js`、`scripts/addAdmin.js`
  - 新增（工程）：`scripts/dev.mjs`（前后端同启）、`.env.example`、`.gitignore`
  - 新增（前端）：`src/modules/admin/`（`index.js`、`AdminLayout`、`AdminLogin`、`AdminArticles`、`AdminArticleEdit`、`admin.css`）
  - 新增：`src/modules/education/pages/EducationArticle.vue`
  - 修改：`src/core/plugin-registry.js`（注册 admin、新增 `nav:false`、导出 `publicPlugins`）
  - 修改：`src/App.vue`（公共导航改用 `publicPlugins`、admin 隐藏公共壳、页脚 V0.5）、`src/modules/home/pages/HomePage.vue`（改用 `publicPlugins`）
  - 修改：`src/services/api/client.js`（`apiGet/apiSend/apiUpload/apiImportDocx`，携带 Cookie）
  - 重写：`src/modules/education/pages/EducationPage.vue`（改为读接口）；`education/index.js`（加 `/education/:id`）
  - 修改：`package.json`（0.4.4→0.5.0；`start` 前后端同启、新增 `serve`、`add-admin`；新增 express/multer/wangEditor/dompurify/mammoth 依赖）、`vite.config.js`（`/api`、`/uploads` 代理）、`README.md`
- **为什么**：把纯前端原型升级为可上公网的内容管理系统；新增 Express + SQLite、多管理员 Session、文章 CRUD、封面/docx 上传、富文本、docx 导入；首页水彩与视差效果保持不变
- **数据与接口**
  - 表：`admins`、`sessions`、`articles`、`article_attachments`
  - 公开：`GET /api/articles`（仅已发布）、`GET /api/articles/:id`、`/uploads/*`
  - 管理：`/api/auth/{login,logout,me}`、`/api/admin/articles`（增删改查）、`/api/upload`、`/api/admin/import/docx`
  - 安全：scrypt 口令、随机 token 仅存哈希、httpOnly + SameSite=Lax（生产 Secure）、登录限流 8 次/15 分钟、上传按文件头白名单 + UUID 命名 + 大小限制、安全响应头、前台 DOMPurify 净化
- **怎么验证**
  - `npm run build` 通过；公共包 119.60 kB，管理端懒加载 chunk（编辑页含编辑器 817.75 kB）
  - 后端：`/api/health` 200；未登录访问 `/admin` 跳 `/admin/login`；`admin/admin12345` 登录 200、`me` 200、登出后 401；草稿/发布/删除接口通过；公开列表只含已发布
  - 上传：webp 200、docx 200（中文文件名正确）、错误类型 415、未登录 401；`/uploads` 图片 200，docx 带 `Content-Disposition: attachment`
  - 无头 Edge 1280×900：登录页/文章列表/wangEditor 编辑页渲染正常；UI 新建并发布后公众端可见（已清理）
  - 公众端：`/education` 列表 3 篇（种子），`/education/:id` 详情正常；DOMPurify 测试中 `<script>`、`onerror`、`javascript:` 均被移除，`window.__xss` 未触发
  - docx 导入：模版 docx → 约 4722 字符 HTML（含表格），图片落 `uploads/`；非 docx 415
  - `npm audit`：10 个 moderate 全部来自 wangEditor/i18next，后端依赖无告警
- **已知问题 / 遗留**
  - `node:sqlite` 仍为实验特性，要求 Node ≥ 22.5；生产建议固定 Node 24
  - 仅提供命令行 `add-admin` 加管理员，暂无管理员管理界面
  - wangEditor 依赖链 10 个 moderate（i18next DoS），`audit fix --force` 会破坏版本，暂不升级
  - docx 导入复杂排版（合并单元格、浮动图片等）会降级
  - 登录限流为单进程内存；多实例部署需外部存储
  - 未实现 CSRF Token（依赖 SameSite=Lax + JSON 请求）；HTTPS 需部署时由 Caddy/Nginx 提供
  - 封面/正文图片未压缩；文章列表未分页、无搜索
  - 未接入自动化测试，当前为手工 + 无头浏览器冒烟
- **回退**：`git reset --hard v0.4.4`（基线 tag）；或停用 `admin` 插件并还原前端改动、删除 `server/ data/ uploads/` 与新增依赖

---

### v0.5.1 — 2026-11-30 — 修复启动失败：开发环境改为单进程内嵌后端

- **动了什么**
  - 修改：`vite.config.js`——新增 `embeddedApi` 插件（`apply: "serve"`），开发时在同一 Vite 进程内启动 Express；若 3001 已有后端则打印「复用已有后端」并跳过
  - 修改：`package.json`——`start` 恢复为 `vite --port 5180 --open`；版本 0.5.0→0.5.1
  - 删除：`scripts/dev.mjs`（双进程启动脚本）
  - 修改：`AGENTS.md`（技术架构、目录结构、插件 `nav`、当前阶段）、`README.md`（启动说明）
- **为什么**：上一版 `npm start` 用双进程脚本；上一次会话遗留的 `npm run serve` 仍占用 3001，新后端 `EADDRINUSE`，脚本随即停掉前端，表现为「启动不了」。改为单进程内嵌后端并支持端口复用，避免残留进程阻断启动
- **怎么验证**
  - 无遗留进程时 `npm run dev -- --port 5180`：**同一个 pid** 同时监听 3001/5180；`/` 200，`/api/articles` 经 Vite 代理 200（3 篇）
  - 先 `npm run server` 再启动前端：终端打印「端口 3001 已在运行，复用已有后端」，代理 `/api/health` 200
  - 结束进程后 3001、5180 均释放
  - `npm run build` 通过
- **已知问题 / 遗留**：若 3001 上是旧版本后端，开发时会复用而不会自动重启，需要时先关闭再启动；Vite 自动换端口时以终端输出地址为准
- **回退**：`git reset --hard v0.5.0`（恢复双进程脚本与 `--strictPort`）

---

### v0.6.0 — 2026-11-30 — 儿童初筛模块（SNAP-IV 26 项答题流程）

- **动了什么**
  - 新增：`src/modules/screening/data/questions.js`（26 题、9/9/8 分组，ESM）
  - 新增：`src/modules/screening/data/options.js`（0～3 分选项）
  - 新增：`src/modules/screening/data/scoring.js`（纯函数计分；`UNVERIFIED_CUTOFFS` 仅保存、未启用）
  - 新增：`src/modules/screening/data/interpretation.js`（免责说明、就医建议、维度范围）
  - 重写：`src/modules/screening/pages/ScreeningPage.vue`（逐题答题、进度条、上一题/下一题、必答校验、答案保留、提交确认、结果页）
  - 重写：`test.js` 为 ESM；用 `vm` 加载原始 `scale.js` 做数值对照
  - 修改：`package.json` 0.5.1→0.6.0；`src/App.vue` 页脚 V0.5→V0.6；`AGENTS.md` 当前阶段
  - 保留：根目录 `scale.js` 不改，仅作对照基准
- **为什么**：把 `/screening` 占位页升级为可运行的 SNAP-IV 26 项（家长版）基础答题模块；按 AGENTS.md 不启用任何风险阈值与等级
- **关键约束**
  - 题目文字、原始顺序、9/9/8 分组、0～3 分选项均照搬 `scale.js`，未改动
  - `1.67 / 1.0` 仅以 `UNVERIFIED_CUTOFFS` 保存，不参与计算或展示
  - 结果只显示三维度均分、作答完整性、筛查非诊断说明与就医建议
- **怎么验证**
  - `node test.js`：通过（26 题；分组 9/9/8；选项 0～3；8 组作答与原 `scale.js` 的 sum/mean/flagged 数值一致；非法/缺失输入抛错；结果无 level）
  - 无头 Edge 1280×900：每题 4 个选项；上一题后答案保留（选中值 2）；未作答点“下一题”提示「请先选择一项再继续」；连续作答 26 题后出现确认；确认后三维度均分 1.33 / 1.44 / 1.50，完整性 26/26；页面不含“高风险/中风险/低风险/确诊/疑似”；控制台 0 报错
  - `npm run build` 通过（75 modules）
- **已知问题 / 遗留**
  - 量表版本、适用年龄、填写者、中文版授权、阈值依据仍待核实，阈值未启用
  - 未做作答结果保存/导出，也未做年龄/监护人信息校验
  - 根目录 `scale.js` 保留为对照基准，后续可移入测试夹具
- **回退**：`git reset --hard v0.5.1`

---

### v0.7.0 — 2026-11-30 — 控制端完善：管理员管理、图片压缩、文章分页搜索

- **动了什么**
  - 新增：`server/services/adminService.js`、`server/routes/admins.js`；`routes/index.js` 挂载 `/api/admin/admins`（`requireAuth` + `requireSuper`）
  - 修改：`server/services/articleService.js`——`listAll` 支持 `q/status/page/pageSize`，返回 `{ items, total, page, pageSize }`
  - 修改：`server/routes/adminArticles.js`——文章列表接收搜索/分页参数
  - 修改：`src/services/api/client.js`——`apiUpload` 前把大于 300KB 的图片用 canvas 压成 webp（≤1600 宽，q0.82），gif/小图不变
  - 修改：`src/modules/admin/index.js`——新增 `/admin/admins` 路由与 `requireSuper` 守卫
  - 修改：`AdminLayout.vue`——超级管理员显示「管理员管理」入口
  - 新增：`src/modules/admin/pages/AdminAdmins.vue`——列表、新增、改角色、启停、重置密码、删除
  - 重写：`AdminArticles.vue`——搜索框、状态筛选、分页
  - 修改：`admin.css`（工具栏/分页/表单/角色下拉）、`README.md`、`package.json` 0.6.0→0.7.0、`App.vue` 页脚 V0.7
- **为什么**：控制端看不到/管不了管理员；文章多了不好查找；上传图片偏大
- **安全与规则**
  - 仅 `super` 可访问管理员接口；不能停用/删除当前登录账号；不能修改自己的角色；至少保留一名启用中的超级管理员
  - 重置密码或停用会清理该账号的登录会话（重置自己的密码除外）
  - 图片压缩在浏览器端完成，不新增依赖；docx 导入的图片不经过该压缩
- **怎么验证**
  - API：super 列表 1 人；新增 `admin_t` 201、重名 400；`admin_t` 登录 200 但访问 `/api/admin/admins` 403；self 改角色 400；重置密码后新密码登录 200；删除 200
  - 搜索/分页：`q=注意` 命中 1 篇；`pageSize=2` 返回 `total=3 / items=2`
  - 无头 Edge 1280×900：super 可见「管理员管理」入口，页面 1 行 + 新增表单；文章页有搜索/状态/分页（共 3 条 · 第 1/1 页），搜索「注意」得 1 行
  - 压缩：2000×1400 PNG 1,925,896 B → webp 986,500 B（约 −49%），上传后可访问 200
  - 控制台 0 报错；`npm run build` 通过；`node test.js` 仍通过
- **已知问题 / 遗留**
  - 图片压缩仅前端、仅大于 300KB 的位图；docx 内图片与直接调用接口的图片不压缩
  - 分页固定每页 10 条，未做每页条数选择；搜索为 LIKE，未建索引/全文检索
  - 角色仅 `super/admin` 两级，无更细粒度权限
- **回退**：`git reset --hard v0.6.0`

---

### v0.7.1 — 2026-11-30 — 部署修复：Render 生产启动

- **动了什么**
  - 修改：`server/index.js`——先可选加载 `.env`；动态导入 app/config；`listen(PORT, "0.0.0.0")`
  - 修改：`package.json`——`serve` 改为 `node server/index.js`（去掉 `--env-file-if-exists`，兼容更多 Node）；0.7.0→0.7.1
  - 修改：`README.md`——新增 Render 部署说明（Start Command / 环境变量 / 临时磁盘）
- **为什么**：Render 误用 `npm run start`（Vite 开发服务器，绑 `localhost:5180`）导致端口检测失败；生产未设 `ADMIN_PASSWORD` 触发种子报错
- **怎么验证**：模拟生产（`NODE_ENV=production` + `ADMIN_PASSWORD` + `PORT=4100` + 空 `DATA_DIR`/`UPLOAD_DIR`）→ 监听 `0.0.0.0:4100`，自动创建管理员并写入 3 篇种子，`/api/health` 200，登录 200
- **部署要点（Render）**
  - Start Command 改成 `npm run serve`（不要用 `npm start`）
  - 环境变量：`NODE_ENV=production`、`ADMIN_PASSWORD=强密码`、`ADMIN_USERNAME`（可选），Node 版本 ≥ 22.5
  - Render 默认磁盘为临时：`data/`、`uploads/` 每次部署会清空；需持久化请挂载磁盘并设 `DATA_DIR`/`UPLOAD_DIR`
- **回退**：`git reset --hard v0.7.0`

---

### v0.7.2 — 2026-12-01 — Render 默认 start 自动切生产

- **动了什么**
  - 新增：`scripts/start.mjs`——检测 `RENDER` 或 `NODE_ENV=production` 时直接运行 Express，否则拉起 Vite 开发服务器
  - 修改：`package.json`——`start` 改为 `node scripts/start.mjs`；0.7.1→0.7.2
  - 修改：`README.md`——Render 的 Start Command 用默认 `npm start` 也可
- **为什么**：Render 默认 Start Command 是 `npm run start`，之前该命令是 Vite 开发服务器（只绑 localhost:5180），导致 Render 扫描不到 0.0.0.0 端口
- **行为**
  - Render/生产：`npm start` → Express，监听 `0.0.0.0:$PORT`
  - 本地：`npm start` → `vite --port 5180 --open`（同以前）
- **怎么验证**：`RENDER=1 NODE_ENV=production PORT=4102 ADMIN_PASSWORD=... npm start` → 输出 `[server] listening on 0.0.0.0:4102`，自动建管理员与种子，`/api/health` 200
- **部署仍需要**：`ADMIN_PASSWORD`（生产必填）、Node ≥ 22.5；Render 临时磁盘会导致 `data/`、`uploads/` 每次部署清空
- **回退**：`git reset --hard v0.7.1`

---

### v0.8.0 — 2026-12-01 — 初筛 / 就医入口免责声明弹窗

- **动了什么**
  - 新增：`src/shared/components/DisclaimerGate.vue`——固定悬浮弹窗，内容区可滚动，需勾选同意后点「进入」
  - 修改：`src/modules/screening/pages/ScreeningPage.vue`——进入前显示「初筛辅助 · 免责声明」，同意后才渲染答题/结果
  - 重写：`src/modules/referral/pages/ReferralPage.vue`——进入前显示「就医指导 · 免责声明」，同意后才渲染模块内容
  - 修改：`package.json` 0.7.2→0.8.0、`src/App.vue` 页脚 V0.8
- **为什么**：在初筛与就医指导入口增加明确的免责声明与知情同意，符合医疗类项目的合规与提示要求
- **怎么验证**
  - `npm run build` 通过
  - 无头 Edge 1280×900：`/screening` 弹窗出现、正文可滚动（`scrollHeight > clientHeight`）、未勾选时按钮禁用、模块内容未渲染；勾选后按钮可用，点「进入」弹窗消失、答题卡出现；`/referral` 同样流程正常；控制台 0 报错
- **已知问题 / 遗留**
  - 同意状态仅在当前页面有效，离开后再次进入需重新勾选（未做会话记忆）
  - 弹窗未做焦点陷阱；移动端未单独实测（样式已适配）
- **回退**：`git reset --hard v0.7.2`

---

### v0.8.1 — 2026-12-01 — 首页主标题流光与星闪

- **动了什么**：`src/modules/home/pages/HomePage.vue` 的 `.line` 改为多色渐变文字，新增 `title-flow`（背景位移 16s 循环，呈流动色彩）与 `title-twinkle`（brightness/saturate 6s 呼吸，呈星光闪动）；两行分别延迟 1.15s / 1.32s；`prefers-reduced-motion` 下沿用原有 `animation: none` 关闭；版本 0.8.0→0.8.1
- **为什么**：用户希望首页标题像星星一样有明暗变化、字里呈现流动色彩
- **怎么验证**：`npm run build` 通过；无头 Edge 1280×900 首屏标题正常显示、渐变可见、控制台 0 报错；静态截图无法体现动态，动画由 CSS 关键帧驱动
- **已知问题 / 遗留**：动态效果需在浏览器中查看；若觉得闪烁过强，可调低 `title-twinkle` 的 `brightness` 上限（1.12 → 1.06 左右）
- **回退**：`git reset --hard v0.8.0`

---

## 记录模板（复制到 `## 记录` 下方使用）

### vX.Y.Z — YYYY-MM-DD — 一句话标题

- **动了什么**
  - 新增：
  - 修改：
  - 删除：
- **为什么**：
- **怎么验证**：`npm run build` / 实测路径与宽度 / 结果
- **已知问题 / 遗留**：
- **回退**：`git reset --hard v上一版` 或 `备份/xxx.zip`

## 当前待定

- 首页视觉基调：已定为**温和暮色星野**（v0.3.0），后续在此基调上微调
- git 已初始化，迁移前基线 tag `v0.4.4`；`v0.5.0` 为后端与内容管理系统
- `scale.js`、`test.js` 仍未接入构建，留待初筛模块
- 后台图片压缩、文章分页/搜索、管理员管理界面、正式 HTTPS 部署待后续处理

