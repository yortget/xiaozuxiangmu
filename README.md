
# 三亚紫金矿业跨境合规文本平台

以三亚紫金矿业跨境业务为模拟场景，将公开政策、国际规则和企业披露整理为可检索、可分析、可查证的课程语料。首页、文本库、关键词、图表、地图和问答都使用同一份 `src/data/complianceDocs.json`。

## 运行

使用 Node.js 22 及项目锁文件。开发和预览默认只监听本机。

```bash
npm ci
npm run dev
npm run build
node scripts/verify-build.mjs
npm run preview
node --test tests/deepseek.test.js
```

静态部署将七条路由及未知路径回退到 `index.html`。世界地图和标题字体由同源静态文件提供。问答通过浏览器请求 DeepSeek。

## 功能表

| 路由 | 可操作的功能 |
| --- | --- |
| `/` | 阅读语料指标；进入文本库、数据概览与各功能；点击等高线图中的地图入口。 |
| `/library` | 检索标题和正文；叠加来源分类与最低风险；切换发布时间排序；分页、展开文献节选、合规分析与原文。 |
| `/keywords` | 按频次浏览词云；选择术语查看关联风险、业务环节、政策主题并展开文献。 |
| `/analysis` | 查看合规主题玫瑰图、业务环节条形图、地域风险雷达与低风险文献仪表盘；展开各图的数据表。 |
| `/map` | 缩放与移动 ECharts 地图；点击标记或用键盘选择地区；查看风险、关键词、坐标和文献。 |
| `/ask` | 配置 Key 与回答模式；快捷提问、流式回答、重试、清空与查证引用。 |
| `/about` | 浏览四步数据管线、分类标准、技术说明和 JSON 字段字典。 |

## 动效与组件

27 个免费 React Bits `JS-CSS` 组件见[组件清单](src/components/reactbits/CATALOG.md)。暖石、铜金、朱砂和崖州青共享样式变量，入场 760 ms、悬停 180 ms、换页 240 ms。导航中的「界面动效」可以一键关闭并保留偏好。系统减弱动效优先，窄屏和触屏显示静态等高线。首页是唯一的 WebGL 区域，GPU 不可用时使用静态版，离屏或标签页隐藏时释放画布。地图和分析仍由 ECharts Canvas 渲染。

[改造审计与指标](docs/redesign-plan.md) · [改前截图](docs/screenshots/before/) · [改后截图](docs/screenshots/after/)

## DeepSeek 配置与联调

在 `/ask` 选择「API 设置」，输入 API Key 并选择「通用对话」或「深度推理」。Key 仅持久化到当前浏览器，提问时作为凭证发给 DeepSeek。原有本地模型设置映射至 `deepseek-flash` 的对应思考模式。受控 SSE 测试覆盖中文拆包、中止与 HTTP 错误，现场真实问答依赖可用的账号凭证和网络。

## 数据与样式

- 文献 JSON 包含来源、地区、业务环节、风险、关键词、摘要、节选、分析、结构化标注和原文链接。所有页面统计可追溯到这些记录。
- `src/data/world.json` 作为独立 GeoJSON 按需请求。地区列表与文献仍可在底图资源异常时使用。
- React 19、React Router 7、Vite 7、ECharts 6、GSAP 和 Motion。样式使用纯 CSS，标题字体带随附许可证。
