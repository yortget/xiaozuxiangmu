# React Bits 答辩版设计与验收

> 本文后半保留第一版改造的历史记录。Motion V3 当前验收见[基线与实测](motion-audit.md)，当前编排见[动效清单](motion-inventory.md)。

## Motion V3 设计

炭黑舞台承托铜色测绘环与青色空间网格，纸面承担文献、图表数据与风险阅读。首页测绘仪由三维 CSS 图层搭建。环面错开飞入，核心翻转后锁定，首屏标题、入口和数据按序出现。原创矿芯纹理缩为左上角品牌图标。共享转场、按钮反馈、减少动效与静态 3D 有统一的模式控制。七页各有两处大效果和四处辅助效果，来源和分层见[动效参考](motion-references.md)。

默认地图沿用 ECharts 2D，3D 使用异步原生 WebGL2 地球。地区选择、坐标和文献来自同一份数据，两种视图共用地图数据。首页预算仍为 250 KB gzip，最大单块仍为 150 KB gzip。新版命令、组件目录和截图入口见 [README](../README.md)。

### 首页材质

使用内置 imagegen 生成原创岩石材质，导出为 `public/mineral-core.webp`。本次将同一纹理裁为 112×112 品牌图标 `public/mineral-mark.webp`。分享图 `public/platform-og.webp` 取自首页定帧。

```text
Create a landscape 3:2 photoreal macro texture for the hero of a premium editorial website about cross-border mining compliance. Top-down orthographic close-up of a single continuous freshly broken graphite / black basalt and copper-bearing ore surface, framed edge to edge. Deep warm-black charcoal rock, granular authentic mineral texture, layered shallow striations going diagonally and pale warm burnished copper veins running through a main branching fissure across center. Flecks of weathered malachite teal only along some parts of the vein, very restrained. Side raking studio light with glints and rough rock relief, great tonal detail, dark outer edges, no empty backdrop since it is a seamless-looking slab. Real geological specimen, not fantasy lava, no glowing flames or smoke, no lettering, no graphic overlays, no people, no watermark. Cinematically composed and crafted but physically plausible. This is a material plate that will be cropped into three adjacent vertical moving slices in CSS.
```


## 基线与审计

React 基线为 `2938f79`。在 Vite 开发模式逐页查看 1440×900 与 390×844，并截取导航结束且首屏稳定后的视图。对比照片位于 [改前](screenshots/before/) 与 [改后](screenshots/after/)。

| 页 | 改前观察 | 本次处理 |
| --- | --- | --- |
| 首页 | 暗底晶体与铜金标题对比强，副标题较淡。窄屏的固定侧栏约占 64 px。概览按钮指向缺失的 `#stats`。静态语料却显示增长率、每日更新与现场数据流。 | 暖石标题台、铜金等高线，首屏直接给使用入口与真实统计；修复锚点，换上真实风险与地区预览。 |
| 文本库 | 分类、排序、每页三条与展开可用。桌面搜索依赖悬浮侧栏。进场节点透明时内容暂时消失。 | 显式搜索、排序、最低风险与重置。详情和原文继续可达。 |
| 关键词 | 词云和关联有效，数据摘要与词云之间缺少明确选择状态，长词需要换行。 | 频次、选择状态、风险与关联文献联动；光泽和缩放仅点明当前状态。 |
| 分析 | 三个 ECharts 图和手写 SVG 仪表盘，初次切入画面可能暂空。窄屏图例密集。 | 仪表盘加入 ECharts；提供键盘可读数据和图例。 |
| 地图 | 世界 GeoJSON 进入路由 JS。地区详情依赖画布指针操作；全球语料没有标记。 | 地图数据独立加载，地区按钮覆盖全部地区并可键盘操作。 |
| 问答 | 引用条目使用可点击 DIV，弹窗焦点无约束。网络拆包可能丢失 token，清空后旧响应可能回写。 | 保留 RAG 和 SSE，修复读取、中止和重试；引用按钮、焦点与状态播报。 |
| 关于 | 字段、技术说明和管线完整；窄屏表格与重复入场影响浏览。 | 四步管线、稳定的窄屏阅读顺序、技术说明堆叠。 |

子页统一移除自动请求的背景视频并使用单个主内容地标。投影和桌面优先保证标题、关键数字与入口可见，手机完整显示操作与信息。

## 组件映射

以下必须项去重共 27 个。源码、官网链接、依赖与实际适配见 [组件目录](../src/components/reactbits/CATALOG.md)。

| 区域 | 必须 | 可选演示备选 |
| --- | --- | --- |
| 全局 | LineSidebar 导航，AnimatedContent 区块与换页，SplitFlapText 等待状态，ClickSpark 主要点击，LogoLoop 来源 | |
| 首页 | Topography 等高线，SplitText 标题，CountUp 概览，MagicBento 功能入口，SpecularButton 主按钮，ScrollExpand 数据预览 | GradientText 页尾标题 |
| 文本库 | AnimatedList 文献，GlideSelect 排序，ElasticSlider 风险，GlareHover 卡片，PixelCard 空态 | FlipCard 摘要切换 |
| 关键词 | VariableProximity 词云，BorderGlow 风险，AnimatedList 关联 | |
| 分析 | Counter 指标，AnimatedContent 图表入场，SpotlightCard 图表聚焦 | |
| 地图 | Crosshair 经纬度，PillNav 地区，AnimatedList 地区文献 | |
| 问答 | BubbleMenu 快捷提问，DecryptedText 等待首段，BorderGlow 引用 | |
| 关于 | Stepper 四步管线，ScrollStack 技术说明，ShinyText 当前步骤，LogoLoop 技术栈 | |

## 节奏与预算

暖石、铜金、朱砂和崖州青共享设计变量。正文即时显示，显示标题与区块入场为 760 ms，悬停 180 ms，路由 240 ms。统一 `cubic-bezier(0.22, 1, 0.36, 1)`。首页 GPU 效果按视口加载，在系统减弱动效、窄屏、隐藏标签页及 WebGL 不可用的场景使用低成本表现。正式图表与地图是两个深色区块。

| 产物 | 基线 gzip | 目标 |
| --- | ---: | --- |
| 首页 JS | 196.6 KB | 首屏静态依赖及自动请求去重合计 ≤250 KB |
| 地图路由 JS | 284.1 KB | 单个 JS 文件 ≤150 KB |
| 图表共享 JS | 206.5 KB | 单个 JS 文件 ≤150 KB |

将世界地图通过 Vite `?url` 作为独立 JSON 请求，Rollup 分离 ECharts 与 zrender / tslib。同源字体、地图 JSON、各路由首次加载量在最终回归记录中列出。gzip 以 Node zlib level 9 测量，1 KB 为 1,000 字节。

## 实测验收

在 Node.js 22 与生产预览中校验实际构建。首屏 JS 含自动加载的首页 WebGL 块，共 **244.6 KB gzip**，上限 250 KB。最大单块为 ECharts 运行时，共 **148.9 KB gzip**，上限 150 KB。地图路由代码约 11.6 KB gzip，地图 GeoJSON 独立请求约 281.3 KB gzip，标题字体为 170.8 KB WOFF2。

1440×900 冷进入后记录的 JS 请求量按文件去重，下表包含共享运行时与该时刻已请求的懒加载组件。首页展示额外包含视口内延后启动的 WebGL。

| 路由 | 首次观测 JS gzip |
| --- | ---: |
| / | 231.4 KB |
| /library | 252.5 KB |
| /keywords | 243.6 KB |
| /analysis | 452.9 KB |
| /map | 459.6 KB |
| /ask | 251.6 KB |
| /about | 244.3 KB |

使用 390×844、768×1024、1024×768、1440×900 和 1920×1080 检查七条路由，共 35 组，页面无横向溢出，正常路径控制台 0 error、0 warning。390 与 1440 分别对七页执行 axe 的 WCAG A/AA 规则扫描，14 组均无违规。回归覆盖搜索深链、刷新、后退滚动恢复、404、排序与分页、词云联动、四个 ECharts 图、地区交互、引用与关于页字段定位。

本机 Chromium 1920×1080 抽样中，首个内容绘制约 240 ms，首屏指标底部约 874 px。首页前 3 秒、列表交互和受控流式更新的帧间隔 P95 分别为 7.1 / 7.1 / 7.1 ms。首页 GPU 初始化样本出现约 129 ms 长任务，标题和指标先显示，等高线随后启动。该数据来自本机浏览器抽样，现场设备需另验。

手动动效开关、系统减弱动效、触屏、离屏和后台状态均有对应测试。模拟 WebGL2 不可用时静态地形可读。模拟地图请求失败时地区资料仍可达，重试后绘图恢复。受控 SSE 验证了跨包中文、错误重试、点击引用、清空后取消旧请求。测试环境未配置有效 Key，真实 DeepSeek 服务联调留待实际账号环境。

改前与改后各 14 张截图，按七条路由和两个指定视口命名。生产构建和预算可通过 README 中的命令复测。
