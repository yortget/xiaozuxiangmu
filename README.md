# 三亚紫金矿业跨境合规文本平台

以三亚紫金矿业跨境业务为模拟场景，将公开政策、国际规则和企业披露整理为可检索、可分析、可查证的课程语料。七条路由使用同一份 `src/data/complianceDocs.json`。

## 运行

使用 Node.js 22 和项目锁文件。开发和预览默认只监听本机。

```bash
npm ci
npm run dev
npm run build
node scripts/verify-build.mjs
npm run preview
node --test tests/deepseek.test.js
```

静态部署将页面路径回退到 `index.html`，静态资源由同源服务器提供。项目包含 `public/platform-og.webp` 作为 1200×630 分享图。生产域名确定后可在部署时把 `og:image` 设置为该图的绝对 URL。

## 功能表

| 路由 | 可操作的功能 |
| --- | --- |
| `/` | 查看三维测绘仪和语料指标；切换三篇真实样本文献；进入文本库、概览、地图和其他功能。 |
| `/library` | 检索标题和正文，叠加来源分类与最低风险，切换发布时间排序、分页，展开节选、分析和原文。 |
| `/keywords` | 从词云选择术语，查看关联风险、业务环节、政策主题和文献。 |
| `/analysis` | 浏览合规主题玫瑰图、业务环节条形图、地域风险雷达和低风险率仪表盘，切换图表／数据视图。 |
| `/map` | 默认 2D 视图支持缩放和平移。可切换 3D 地球并拖动、按地区定位或复位。两种视图共用地区、文献和风险面板。 |
| `/ask` | 配置 Key 与回答模式，使用快捷提问、流式回答、重试、清空与引用查证。 |
| `/about` | 使用四步数据管线，按维度聚焦标注方法，查看技术说明与 JSON 字段。 |

## 动效与组件

Motion V3 使用 **34 个** React Bits 免费 `JS-CSS` 组件，包括新增的 `Stack`、`TiltedCard`、`FlipCard`、`PixelTransition`、`RotatingText`、`Magnet` 和 `TargetCursor`。同一次打开网站期间，每条路由首次进入时按节拍从空场出现，向下滚动会触发各区块的首次入场。标题翻起，短标签弹入，卡片扇开，整块面板沿轴展开。首页测绘仪组装后播放 12 秒轨道循环，离屏或切到后台时暂停。侧栏高亮沿同一图层滑动。系统减弱动效保留每条路由一次 140 ms 淡入及静态 3D 地区定位。标题使用本地 Noto Serif SC。

[动效清单](docs/motion-inventory.md) · [参考调研](docs/motion-references.md) · [基线与验收](docs/motion-audit.md) · [React Bits 组件目录](src/components/reactbits/CATALOG.md) · [首页开场回放](docs/screenshots/motion-v3/feedback/home-opening.gif) · [测绘仪循环回放](docs/screenshots/motion-v3/feedback/survey-loop.webp) · [截图](docs/screenshots/motion-v3/)

## 地图与问答

- 2D 使用 ECharts Canvas，3D 使用按需加载的原生 WebGL2。两者共用同源 GeoJSON；地图资源异常时仍可浏览地区文献，WebGL 故障时恢复 2D。硬件抽样及构建预算见验收文档。
- 在 `/ask` 选择「API 设置」以输入 Key。Key 保存在当前浏览器，提问时作为凭证发给 DeepSeek。自动测试覆盖 SSE 拆包、取消、HTTP 错误，浏览器回归使用受控 SSE。真实联调使用自己的有效账号与网络。
- React 19、React Router 7、Vite 7、ECharts 6、GSAP 与 Motion。样式使用纯 CSS 和系统中文字体。
