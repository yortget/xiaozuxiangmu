# Motion V3 动效参考

以下时长、位移与缓动是本站实现参数。采用 React Bits 免费 JS-CSS 注册表源文件，其他案例以交互行为、分层与节奏为参考。

| 来源与查看情况 | 触发 | 时间轴与缓动 | 图层与借鉴 | 落位 |
| --- | --- | --- | --- | --- |
| [Figma Smart Animate](https://help.figma.com/hc/en-us/articles/360039818874-Smart-animate-layers-between-frames) · 已读 | 切换 2D／3D | 360 ms 快速减速 | 对应图层保持视觉位置。地图面板、选中地区名称和资料在固定层，切换时分离装饰层与真实地图 | 地图 |
| [Figma 按钮变体](https://help.figma.com/hc/en-us/articles/39712951432343-Design-an-interactive-button-component) · 已读 | 悬停、按下、放开、离开 | 110 ms 加速压下，200 ms 减速释放 | 交互目标保持同一节点。反馈在按钮表面和图标，键盘焦点独立可见 | 全站、首页主入口 |
| [Figma 交互触发](https://help.figma.com/hc/en-us/articles/31242843431575-Add-interactions-to-an-element) · 已读 | 指针接近、移动或离开 | 200 ms 量级回到静止位置 | 借鉴跟随指针时画面分层。词云和 CTA 的视觉层响应，内容和命中区域固定 | 首页、关键词 |
| [Figma Motion 工作室课程](https://help.figma.com/hc/en-us/articles/42847574436119-Workflow-lab-New-tools-more-expression-with-Figma-Motion-Figma-Weave-and-shaders) · 已读 | 首页首次呈现 | 80–980 ms，两层错后 90、180 ms | 借鉴时间轴分轨。画面分矿芯、测绘底板、标题三个层级 | 首页 |
| [SANTAL · Awwwards SOTD](https://www.awwwards.com/sites/santal) 和[作者案例](https://thefirstthelast.agency/work/santal-architecture) · 奖项索引及作者案例已查 | 首次进入 | 900 ms 进出对称曲线，末段停稳 | 借鉴门体剖开的机械节奏和工程图承托；用三片真实岩石纹理和标尺，标题留在前景 | 首页 |
| [Lusion Atlas Motion](https://lusion.co/projects/atlas_motion/) 与 [Of The Oak](https://lusion.co/projects/of_the_oak/) · 作者案例已读 | 首帧与查看后续剖面 | 900 ms 有限入场，等高线按视口启动 | 借鉴制造细节、原材质和一处三维焦点。纹理大层保持原始颗粒，阴影与铜边为次层 | 首页 |
| [Godly 当前入口 Recent](https://recent.design/) · 已查看目录 | 首屏、浏览页面 | 主视觉一拍，次要区块稍后触发 | 以目录案例校对大图面积和导航尺度，固定文本轴与留白 | 全站 |
| [MotionSites 三维参考目录](https://motionsites.ai/3d-websites) · 已查看公开说明 | 首次进入、主动操作三维 | 900 ms 开场，520 ms 视角减速 | 借鉴按触发整理场景、背景与互动的描述方式，写成可验收的动画登记 | 首页、地图 |
| [Active Theory](https://activetheory.net/) · 首页依赖脚本，[开发者的 V6 案例](https://www.richardczhou.com/)已查 | 进入深色场景 | 一次有限主体位移 | 借鉴几何深度和深色背景上的主要视觉对象，克制渲染层数 | 首页、地图 |
| [Codrops Cover Transition](https://tympanus.net/codrops/2022/07/06/how-to-create-a-cover-page-transition/) · 正文索引已读；[Zenova](https://github.com/wanderingboxer/Zenova) · 仓库已查 | 路径变化 | 420 ms 进出对称曲线，两条遮片方向相反 | 借鉴上下层交错切换。遮片在内容后面，可由下一次换页中断；以 transform 实现 | 全站 |
| [21st Animated Shifting Tab](https://21st.dev/community/components/uniquesonu/animated-shifting-tab-component) · 已读 | 选 2D／3D | 360 ms，方向来自相邻索引 | 选中状态即时更新，局部标记向相同方向移入 | 地图 |
| [Aceternity 3D Card Hover](https://ui.aceternity.com/components/3d-card-effect) · 已读 | 查看文献、选词或接近标牌 | 展开时倾转 20° 以上，指针离开回正 | 保持真实文字平面可读，在装饰卡上表现透视高度 | 文本库、关键词 |
| [Motion Primitives Morphing Dialog](https://motion-primitives.com/docs/morphing-dialog) · 作者文档可达 | 打开或收起详情 | 420 ms 对称位移 | 借鉴卡片原位到详情的形态对应，资料内容首帧可读 | 文本库 |
| [Spline 社区](https://community.spline.design/) 与[互动球体](https://spline.design/academy/tutorials/creating-interactivereactive-spheres-in-3d) · 现入口与教程已查 | 旋转地球、选择地区 | 520 ms 减速停稳，拖动跟手 | 静止标签、边界、地标、球体分别处理 | 地图 |
| [Bruno Simon](https://bruno-simon.com/) · 作者站已查 | 拖动、复位、按地区选中 | 直接控制，地区镜头 520 ms | 采用可预测的镜头和独立控制入口 | 地图 |
| [Magic UI Animated Beam](https://magicui.design/docs/components/animated-beam) · 已读 | 发送问题 | 440 ms 一次位移 | 两端对应输入与回答区，光束在内容后方 | 问答 |
| [Rive State Machine](https://github.com/rive-app/help-center/blob/master/editor/state-machine.md?plain=1) 与 [LottieFiles 分段触发](https://lottiefiles.com/blog/working-with-lottie-animations/how-to-chain-interactions-lottie-interactivity) · 官方资料已查 | 开始、首段、完成、失败 | 单次状态切换与 200 ms 反馈 | 每一段关联真实请求状态，正文流随到随显示 | 问答 |
| [React Bits](https://www.reactbits.dev/get-started/index) 与[注册表](https://reactbits.dev/llms.txt) · 核验免费变体 | 点击、滚动、指针及数据更新 | 由对应组件与全局模式共同控制 | 34 个源码组件及适配见 [CATALOG](../src/components/reactbits/CATALOG.md) | 七页 |

[Figma Community Animation Components](https://www.figma.com/community/file/1633801115054322499/animation-components) 返回 403。社区的 `micro-interactions`、`motion system`、`3D landing page` 搜索入口也未能读取，以已核实的 Figma Learn 案例补足具体的图层和状态对应。Codrops 正文入口受访问限制，采用作者原文的索引内容核对分层与缓动。Zenova 仓库 API 未列出许可，本站实现独立编写。
