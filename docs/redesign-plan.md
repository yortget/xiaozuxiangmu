
# React Bits 答辩版改造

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
