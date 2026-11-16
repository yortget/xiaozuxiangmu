# React Bits 组件目录

平台接入 34 个去重组件，全部来自免费 JS-CSS 注册表条目。上游版权和许可随应用保留在 [LICENSE.md](LICENSE.md)。五个标明“基线组件”的版本延续原有适配。下表指纹记录本次核对的注册表响应 SHA-256 前 12 位。

| 组件与官网 | 变体 | 注册表依赖 | 落位 | 适配 | 源指纹 |
| --- | --- | --- | --- | --- | --- |
| [LineSidebar](https://www.reactbits.dev/components/line-sidebar) | JS-CSS | React | 全局导航 | 保留邻近衰减，接入 NavLink 和全局开关 | `9d8877a490ca` |
| [AnimatedContent](https://www.reactbits.dev/animations/animated-content) | JS-CSS | gsap | 分析图表组 | 正文首帧可读，使用统一缓动和 GSAP 清理 | `2f07597b8ba2` |
| [SplitFlapText](https://www.reactbits.dev/text-animations/split-flap-text) | JS-CSS | React | 路由等待 | 暖石色中文翻牌，单次播放 | `0fc06dfd0690` |
| [ClickSpark](https://www.reactbits.dev/animations/click-spark) | JS-CSS | React | 首页主要按钮 | 基线组件，限定到符合偏好的鼠标主操作 | `1e88798cd233` |
| [LogoLoop](https://www.reactbits.dev/animations/logo-loop) | JS-CSS | React | 共同页脚、关于技术栈 | 文字信源与技术清单，视口异步加载，移入时暂停 | `645e546513b3` |
| [Topography](https://www.reactbits.dev/backgrounds/topography) | JS-CSS | React | 首页后续地形剖面 | 原生 WebGL2 异步加载，暖铜配色与静态地形回退 | `572fe7f132b3` |
| [SplitText](https://www.reactbits.dev/text-animations/split-text) | JS-CSS | gsap、@gsap/react | 首页标题 | 基线组件，按行入场并保留单一可读标题 | `959579f354cc` |
| [CountUp](https://www.reactbits.dev/text-animations/count-up) | JS-CSS | motion | 首页数据概览 | 基线组件，使用语料真实值和等宽数字 | `aad5fe28effd` |
| [MagicBento](https://www.reactbits.dev/components/magic-bento) | JS-CSS | @hugeicons/react、@hugeicons/core-free-icons | 首页功能入口 | 替换示例图标和数据，真实链接与轻量聚光 | `24c1b2c2f38d` |
| [SpecularButton](https://www.reactbits.dev/components/specular-button) | JS-CSS | React | 首页进入文本库 | 指针镜面高光改用 CSS 层，链接语义保留 | `afcbd786acee` |
| [ScrollExpand](https://www.reactbits.dev/animations/scroll-expand) | JS-CSS | React | 首页地区风险速览 | 沿用滚动进度与平滑算法，普通布局中只缩放与调透明度 | `c35b0ffdc0c4` |
| [AnimatedList](https://www.reactbits.dev/components/animated-list) | JS-CSS | @hugeicons/react、@hugeicons/core-free-icons | 文本库、关键词关联、地区文献 | 使用语义列表承载独立的文献按钮及链接，保持正文可读 | `88ef0c85d735` |
| [GlideSelect](https://www.reactbits.dev/micro/glide-select) | JS-CSS | @hugeicons/react、@hugeicons/core-free-icons | 文本库排序 | 本地图标、低饱和色、保留键盘选择 | `bd75bdee568d` |
| [ElasticSlider](https://www.reactbits.dev/components/elastic-slider) | JS-CSS | @hugeicons/react、@hugeicons/core-free-icons | 文本库最低风险 | 可键盘选择的三档风险，保留可读档位文本 | `8b35d708c4cf` |
| [GlareHover](https://www.reactbits.dev/animations/glare-hover) | JS-CSS | React | 文献卡片 | 仅活动指针卡片显示短时金属光泽 | `8bb09c077436` |
| [PixelCard](https://www.reactbits.dev/components/pixel-card) | JS-CSS | React | 文本库无结果 | 暖石像素，低透明度触发，内容和重置按钮常驻 | `fa027f6e46d9` |
| [VariableProximity](https://www.reactbits.dev/text-animations/variable-proximity) | JS-CSS | React | 词云 | 沿用距离衰减，字宽固定，只对词语视觉层缩放 | `526df941419d` |
| [BorderGlow](https://www.reactbits.dev/components/border-glow) | JS-CSS | React | 关键词风险、问答引用 | 铜、朱砂和崖州青随边缘反馈，控制可关闭 | `f8dcca14b71d` |
| [Counter](https://www.reactbits.dev/components/counter) | JS-CSS | React | 分析 KPI | 使用真实文献和主题数据，整组数字滚动 | `0c7c814b981f` |
| [SpotlightCard](https://www.reactbits.dev/components/spotlight-card) | JS-CSS | React | 分析图表卡 | 基线组件，暗舱低强度聚光，可关闭 | `c20166b02fa4` |
| [Crosshair](https://www.reactbits.dev/animations/crosshair) | JS-CSS | React | 地图指针 | 范围限制到 ECharts 容器，经纬度由地图投影计算 | `3644cb66b846` |
| [PillNav](https://www.reactbits.dev/components/pill-nav) | JS-CSS | React | 地图地区选择 | 受控按钮与当前地区状态，保留键盘和移动换行 | `cc0707933b65` |
| [BubbleMenu](https://www.reactbits.dev/components/bubble-menu) | JS-CSS | gsap | 问答快捷提问 | 沿用错峰缩放及标签移动，行内可键盘展开 | `c968d36591b8` |
| [DecryptedText](https://www.reactbits.dev/text-animations/decrypted-text) | JS-CSS | motion | 问答等待首段 | 限短状态，保留辅助技术静态标签 | `fb5272981890` |
| [Stepper](https://www.reactbits.dev/components/stepper) | JS-CSS | @hugeicons/react、@hugeicons/core-free-icons | 关于数据管线 | 四个可达步骤，取消内容高度插值 | `2494fd764b35` |
| [ScrollStack](https://www.reactbits.dev/components/scroll-stack) | JS-CSS | React | 关于技术说明 | 桌面随页面滚动，触屏与减弱动效为静态阅读顺序 | `b6c6e69f53bd` |
| [ShinyText](https://www.reactbits.dev/text-animations/shiny-text) | JS-CSS | React | 关于当前步骤 | 基线组件，短时扫光与暖铜文本 | `bbfad744e11b` |
| [Stack](https://www.reactbits.dev/components/stack) | JS-CSS | motion | 首页语料选读 | 三篇真实文献的可操作卡叠 | `5371e3eac061` |
| [TiltedCard](https://www.reactbits.dev/components/tilted-card) | JS-CSS | React | 文献详情、选词标牌 | 控制翻面与局部透视，装饰与可读内容分层 | `748a7ebb6d16` |
| [FlipCard](https://www.reactbits.dev/components/flip-card) | JS-CSS | motion | 分析、问答、关于 | 由模式、引文展开和步骤驱动的受控翻面 | `670cb3b3933c` |
| [PixelTransition](https://www.reactbits.dev/animations/pixel-transition) | JS-CSS | React | 分析、关键词、关于 | 一次性的结果标记，DPR 受限 | `b66d1464a734` |
| [RotatingText](https://www.reactbits.dev/text-animations/rotating-text) | JS-CSS | motion | 问答 | 用请求状态驱动整词切换 | `3434afdd5ed6` |
| [Magnet](https://www.reactbits.dev/animations/magnet) | JS-CSS | React | 首页查阅入口 | 精细指针邻近时小幅变换 | `d63fcb2926f6` |
| [TargetCursor](https://www.reactbits.dev/animations/target-cursor) | JS-CSS | react-dom | 分析 | 仅限数据控制，保留系统光标与静止角标 | `973d76664e56` |

注册表需要的 GSAP、@gsap/react 和 Motion 均为已有依赖。Hugeicons 示例图标以项目现有图标替换，新增 npm 运行依赖为 0。SpecularButton、ScrollExpand、VariableProximity 与 BubbleMenu 保留对应上游视觉行为，适配为适合本站语义、可访问性与帧预算的实现。

[React Bits 官方组件清单](https://reactbits.dev/llms.txt)
