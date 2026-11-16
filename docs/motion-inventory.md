# Motion V3 动效清单

七页首访时，每个排队组件从完全透明开始。首屏按顺序入场，下方区块在滚入视口时依次出现。同一文档内每条路由播放一次。九种表现包括透视翻起、上浮、短标签弹入、面板翻开、落下回弹、侧滑、悬摆、卡片扇开和沿竖轴展开。键盘焦点到达时，目标及其上层区块立即可见。桌面大动效用粗体标出，七页各有两处大动效和四处辅助效果，同一交互的悬停、按下、释放和离开合计一处。调研和具体借鉴见[动效参考](motion-references.md)，上游组件和适配见[组件目录](../src/components/reactbits/CATALOG.md)。

| 页面 | 大动效与触发 | 辅助动效与触发 |
| --- | --- | --- |
| 首页 | **三维测绘仪**随首屏队列启动，铜环从两侧展开，核心从 176 px 外翻转 122° 入位，三条轨道依次合拢。接上 12 秒循环后，青、铜双光点反向绕行。5 s 擦肩时依次扫亮三条轨道，金光沿晶棱下行，引出两道地面波纹。**语料卡叠**随点击、方向键或类型选择翻展，后方样本文献装饰层横移 132 px，选读立即更新。 | 标题 `SplitText` 分行入场，概览 `CountUp` 入视口统计，`Magnet`、`SpecularButton` 与 `ClickSpark` 共同反馈主入口，`MagicBento` 悬停聚焦功能入口。 |
| 分析 | **图表背板**进入页面时从两侧滑过 132 px，错后 75 ms 绘制第二行。**图表／数据牌**在模式切换时由 `FlipCard` 翻转 180°。 | `Counter` 滚动真实指标，`SpotlightCard` 突出当前图表，`TargetCursor` 只在分析控制区提供角标，`PixelTransition` 更新视图印记。 |
| 地图 | **地图模式切换**在 2D／3D 可见时以 360 ms 让测绘装饰层横移 124 px。**地球转向**由地区选择发起，沿最短球面弧转向，跨区镜头 520 ms。 | `PillNav` 选中轨，`Crosshair` 指针定位，地标及选中区域状态点，`AnimatedList` 地区文献更新。 |
| 问答 | **发送动线**在发送与重试时移动 152 px 的纵向距离，440 ms 后消失。**来源封套**由参考文献按钮触发 `FlipCard` 180° 翻面，来源列表即时展开。 | `BubbleMenu` 展示快捷提问，`DecryptedText` 提示首段等待，`RotatingText` 响应现有请求状态，`BorderGlow` 聚焦引用来源。 |
| 文本库 | **档案封套**打开详情时横移 132 px 并转动 28°，封套内部使用 `TiltedCard`。**分页装饰**由前进或后退方向决定，从 128 px 外掠入。 | `AnimatedList` 更新可见结果，`GlideSelect` 出版时间选中，`ElasticSlider` 风险档位，`GlareHover` 细指针聚焦。 |
| 关键词 | **词云装饰墙**进入视口时两片纹理从相反方向横移 128 px。**关联档案牌**在选择不同词时由 `TiltedCard` 翻转 180°。 | `VariableProximity` 邻近反馈，`BorderGlow` 风险状态，`AnimatedList` 关联文献更新，`PixelTransition` 反馈选词。 |
| 关于 | **流程示意牌**选择步骤时由 `FlipCard` 翻转 180°。**技术栈背层**滚入视口时两片水平错开 125 px，后层延后 95 ms。 | `Stepper` 步骤标记，`ShinyText` 当前步骤扫光，`LogoLoop` 技术栈循环，`PixelTransition` 标注维度选择。 |

## 共用与补充动效

- 首次进入新路径时，两层转场斜向通过主内容背后，420 ms，随下一次导航退出。加载未完成时由 `SplitFlapText` 翻牌一次。横向移动由装饰容器裁切。
- `LineSidebar` 在桌面为相邻导航项提供轻量反馈。选中底板沿同一图层滑向目标，480 ms，参考 [Figma Smart Animate](https://help.figma.com/hc/en-us/articles/360039818874-Smart-animate-layers-between-frames)。按钮释放采用 200 ms 减速，按下采用 110 ms 加速。焦点、选中、异常和禁用都有独立的可读状态。
- 测绘仪循环使用 CSS 三维空间中的轨道、尾迹和晶体遮挡。滚出视口或切到后台时保留播放位置并暂停。参见[开场回放](screenshots/motion-v3/feedback/home-opening.gif)和[轨道循环](screenshots/motion-v3/feedback/survey-loop.webp)。
- `LogoLoop` 来源条在桌面可见时才运行。首页保留 `ScrollExpand` 地区速览与后续 `Topography` 地形剖面。文本库保留 `PixelCard` 空态。分析保留 `AnimatedContent` 图表区域进场。关于保留 `ScrollStack` 的技术栈自然滚动。
- 新编排的 DOM 场景属性统一为 `transform` 和 `opacity`。既有 React Bits 的局部渐层光泽和 ECharts 数据绘制由各自的渲染器处理。无障碍模式下停止循环、背景视差和三维镜头运动。
- 系统减弱动效仅在进入每条路由时播放一次 140 ms 淡入。手动切换入口已移除，页面响应系统偏好。3D 模式保留静态视图和地区定位。窄屏保留阅读、触控与有限位移。
