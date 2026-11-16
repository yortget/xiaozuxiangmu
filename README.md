# 三亚紫金矿业 · 跨境合规文本平台

面向「三亚紫金矿业跨境业务」场景的合规文本采集、分析与可视化展示平台。
项目已从 **Vue 3 全面重构为 React 19**，动效部分接入 [React Bits](https://www.reactbits.dev/) 开源组件。

## 技术栈

| 能力 | 选型 |
| --- | --- |
| UI 框架 | React 19（函数组件 + Hooks，无任何 Vue 语法） |
| 路由 | React Router 7（`BrowserRouter` / `Routes` / `Route` / `NavLink` / `useSearchParams`） |
| 构建 | Vite 7 + `@vitejs/plugin-react` |
| 图表 | ECharts 6（按需注册 `echarts/core`，体积约为整包一半） |
| 动效 | React Bits：`SplitText`、`CountUp`、`ShinyText`、`SpotlightCard`、`ClickSpark`（gsap / motion） |
| AI 问答 | DeepSeek Chat Completions 流式接口 + 本地 RAG 检索 |

## 页面结构

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/` | 首页 | 晶体视觉首屏、数据智能概览、可视化引擎区块、CTA、页脚 |
| `/library` | 文本库 | 分类侧栏、搜索、排序、分页、详情展开 |
| `/keywords` | 关键词 | 特征词云、风险等级透视、关联业务环节 / 政策主题、关联文献 |
| `/analysis` | 数据可视化 | 主题玫瑰图、业务环节条形图、地域风险雷达、低风险率仪表盘 |
| `/map` | 合规地图 | ECharts 世界地图涟漪散点 + 地区详情侧栏 |
| `/ask` | AI 问答 | 流式对话、文献引用、API Key 设置弹窗 |
| `/about` | 关于 | 项目背景、数据管线、标注体系、技术选型与字段字典 |

## 目录说明

```
src/
├── components/
│   ├── reactbits/      # React Bits 组件源码（SplitText / CountUp / ShinyText / SpotlightCard / ClickSpark）
│   ├── gonggongzujian/ # 公共组件：侧边导航、子页背景视频
│   ├── home/ analysis/ library/ keywords/ ask/ map/ about/
├── pages/              # 路由页面（原 views/*.vue）
├── hooks/              # useReveal（滚动渐显）、useEchart、useChat
├── lib/                # docs.js（数据聚合）、echarts.js（图表按需注册）
├── services/           # deepseek.js（流式请求）、rag.js（关键词检索）
├── styles/             # 每个组件一个样式文件，选择器统一收敛在组件根类下
└── data/               # complianceDocs.json / world.json
```

> 说明：原 Vue 的 `<style scoped>` 通过「样式文件 + 组件根类前缀」的方式等价实现，
> 既保持原有视觉与响应式断点一致，也避免全局类名冲突。

## 本地运行

```bash
npm install
npm run dev      # 开发预览
npm run build    # 生产构建
npm run preview  # 预览构建产物
```

## AI 问答配置

进入 `/ask` 页面 → 右上角设置按钮 → 填入 DeepSeek API Key（仅保存在浏览器 `localStorage`）。
未配置 Key 时页面会给出提示，检索与引用逻辑仍可正常展示。

## 数据

`src/data/complianceDocs.json` 收录 30 篇合规文献，字段包含来源类型、地区、业务环节、风险等级、
关键词、摘要、原文节选、合规分析及 `analysisResult` 深层标注，供文本库、关键词、分析、地图与 RAG 共用。
