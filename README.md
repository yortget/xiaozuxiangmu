# 三亚紫金矿业 · 跨境合规文本平台

以三亚紫金矿业跨境业务为模拟场景，把公开政策、国际规则与企业披露整理成**可检索、可分析、可查证**的课程语料。

本项目为**前后端分离的完整应用**：前端 React 19 + Vite 7，后端 Node.js 24 + Express 5，数据库 SQLite（Node 内置 `node:sqlite`）。八个页面全部通过后端 HTTP 接口取数，登录、收藏、检索日志与 AI 问答会话都会落库。

## 在线地址

| 用途 | 地址 |
| --- | --- |
| 前端（主页面，可跳转所有子页） | <https://dongtaiwangzhan.top/zijinkuangye/> |
| 后端接口基址 | <https://dongtaiwangzhan.top/zijinkuangye/api> |
| 接口说明（JSON） | <https://dongtaiwangzhan.top/zijinkuangye/api/meta> |
| 健康检查 | <https://dongtaiwangzhan.top/zijinkuangye/api/health> |
| 运行状态与数据库表行数 | <https://dongtaiwangzhan.top/zijinkuangye/about> 的「后端服务与数据库」面板 |

## 技术栈

| 层 | 选型 |
| --- | --- |
| 前端 | React 19、React Router 7、Vite 7、ECharts 6、GSAP + Motion、34 个 React Bits 动效组件 |
| 后端 | Node.js 24、Express 5、`node:crypto`（scrypt 口令散列 + 自实现 HS256 JWT）、`node:sqlite` |
| 数据库 | SQLite 3（`zijinkuangye.sqlite`，10 张表 + 1 个视图） |
| 部署 | Ubuntu 24.04 + nginx 反向代理 + systemd + Let's Encrypt HTTPS |

后端除 Express 外没有第三方运行时依赖：口令散列、令牌签发、SQLite 访问都用 Node 官方模块实现，部署时不需要额外安装数据库服务。

## 目录结构

```
zijinkuangye/
├─ src/                        # React 前端
│  ├─ pages/                   # 7 个业务页面 + 账户页
│  ├─ components/              # 版式、图表、地图、React Bits 动效
│  ├─ lib/api.js               # 后端接口客户端（统一信封、JWT、超时）
│  ├─ lib/corpus.js            # 语料派生数据（接口与内置快照共用同一套计算）
│  ├─ state/CorpusContext.jsx  # 全局语料数据源（接口优先，失败降级）
│  ├─ state/AuthContext.jsx    # 登录状态与收藏
│  └─ services/deepseek.js     # 问答流式客户端（对接后端 SSE）
├─ server/                     # Node.js 后端
│  ├─ src/index.js             # 启动入口（建库 → 迁移 → 监听）
│  ├─ src/app.js               # Express 装配、访问日志、统一错误处理
│  ├─ src/routes/              # auth / documents / keywords / analysis / favorites / collection / ai / meta
│  ├─ src/services/            # 文献检索、RAG 召回、DeepSeek 流式代理
│  ├─ src/middleware/auth.js   # JWT 鉴权、角色校验、限流、审计
│  ├─ src/db/schema.sql        # 10 张表 + 视图的建表脚本
│  ├─ src/db/seed.js           # 语料入库 + 演示账号 + 历史采集任务
│  └─ data/knowledge/          # 语料快照（由 npm run corpus:sync 同步）
├─ deploy/                     # 部署脚本、systemd 单元、nginx 配置
├─ tests/                      # 接口契约测试 + 问答客户端单元测试
└─ scripts/                    # 构建预算校验、语料同步
```

## 本地运行

需要 Node.js ≥ 22.5（`node:sqlite` 自 22.5 起可用，推荐 24）。

```bash
# 1. 安装前后端依赖
npm ci
npm run api:install

# 2. 同步语料并初始化数据库
npm run corpus:sync
npm run db:migrate
npm run db:seed

# 3. 终端 A：启动后端（http://127.0.0.1:8090/api）
npm run api

# 4. 终端 B：启动前端（http://127.0.0.1:5173/zijinkuangye/）
npm run dev
```

Vite 已配置代理，前端 `/zijinkuangye/api/*` 会转发到 `127.0.0.1:8090/api/*`，本地不需要处理跨域。

### 演示账号

| 账号 | 密码 | 角色 | 可做 |
| --- | --- | --- | --- |
| `admin` | `Zijin@2026` | 管理员 | 全部功能 + 新建/执行采集任务 |
| `yanjiu` | `Yanjiu@2026` | 合规研究员 | 收藏 + 采集任务 |
| `visitor` | `Visitor@2026` | 普通用户 | 浏览 + 收藏 |

也可以在 <https://dongtaiwangzhan.top/zijinkuangye/account> 直接注册新账号（默认 `viewer` 角色）。

## 接口一览（26 个）

接口基址：`https://dongtaiwangzhan.top/zijinkuangye/api`

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 健康检查（版本、运行时长、文献数） |
| GET | `/api/meta` | 平台元信息、技术栈、数据库表行数、接口清单 |
| POST | `/api/auth/register` | 注册（scrypt 加盐散列存库，返回 JWT） |
| POST | `/api/auth/login` | 登录，签发 HS256 JWT（默认 12 小时） |
| GET | `/api/auth/me` | 当前用户（需 Bearer Token） |
| POST | `/api/auth/logout` | 退出登录（写审计日志） |
| GET | `/api/documents` | 文本库检索：`search`／`category`／`risk`／`sort`／`page`／`pageSize` |
| GET | `/api/documents/stats` | 语料概览（篇数、来源类型、高风险数、地区数、关键词数） |
| GET | `/api/documents/categories` | 7 个来源分类及计数 |
| GET | `/api/documents/:id` | 单篇文献详情 |
| GET | `/api/documents/hot-searches` | 检索热词（`search_logs` 聚合） |
| GET | `/api/keywords` | 关键词聚合（词云） |
| GET | `/api/keywords/:name/related` | 关键词档案：关联文献、风险/环节/主题分组 |
| GET | `/api/analysis/overview` | 分析页四张图表的数据 |
| GET | `/api/map/regions` | 合规地图地区风险分布 |
| GET | `/api/favorites` | 我的收藏（需登录） |
| GET | `/api/favorites/ids` | 收藏的文献 id 集合（需登录） |
| POST | `/api/favorites/:documentId/toggle` | 收藏／取消收藏（需登录） |
| DELETE | `/api/favorites/:documentId` | 删除收藏（需登录） |
| GET | `/api/collection/tasks` | 采集任务列表与汇总 |
| POST | `/api/collection/tasks` | 新建采集任务（需 `admin` / `researcher`） |
| POST | `/api/collection/tasks/:id/run` | 执行采集任务，回写条数（需登录） |
| GET | `/api/ai/status` | 问答可用性（服务端是否配置 Key、模型列表、召回条数） |
| POST | `/api/ai/chat` | 流式问答（SSE）：服务端 RAG 召回 → 调模型 → 会话落库 |
| GET | `/api/ai/sessions` | 我的问答会话（需登录） |
| GET | `/api/ai/sessions/:id` | 会话消息与引用（需登录） |

所有响应统一为 `{ code, message, data }`，`code = 0` 表示成功；列表接口额外返回 `meta`（分页与筛选回显）。

### 请求示例

```bash
# 登录拿 Token
curl -s -X POST https://dongtaiwangzhan.top/zijinkuangye/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"account":"admin","password":"Zijin@2026"}'

# 带 Token 收藏第 1 篇文献
curl -s -X POST https://dongtaiwangzhan.top/zijinkuangye/api/favorites/1/toggle \
  -H "Authorization: Bearer <token>"

# 数据库层检索：只找「中及高」风险且含"数据跨境"的文献
curl -s 'https://dongtaiwangzhan.top/zijinkuangye/api/documents?search=%E6%95%B0%E6%8D%AE%E8%B7%A8%E5%A2%83&risk=1&pageSize=10'
```

## 数据库

| 项 | 值 |
| --- | --- |
| 类型 | SQLite 3（WAL 模式，`node:sqlite` 驱动，无外部服务） |
| 文件 | `server/data/zijinkuangye.sqlite`（线上：`/opt/zijinkuangye-api/data/zijinkuangye.sqlite`） |
| 建表脚本 | [`server/src/db/schema.sql`](server/src/db/schema.sql) |
| 管理工具 | DB Browser for SQLite / Navicat / DBeaver 可直接打开该文件 |

10 张表覆盖用户、语料、关键词、采集、检索、问答与审计：

| 表 | 作用 | 线上行数 |
| --- | --- | --- |
| `users` | 账号、scrypt 口令散列、角色（viewer / researcher / admin） | 3 |
| `documents` | 合规文献主表（30 篇真实语料，含 JSON 标注结果） | 30 |
| `keywords` | 去重关键词字典与出现次数 | 142 |
| `document_keywords` | 文献 ↔ 关键词多对多关联 | 152 |
| `collection_tasks` | 文本采集任务（渠道、状态、命中条数） | 4 |
| `search_logs` | 文本库检索日志（热词来源） | 0 |
| `chat_sessions` / `chat_messages` | AI 问答会话与消息（含引用 JSON） | 0 / 0 |
| `favorites` | 用户收藏（唯一约束防重复） | 0 |
| `audit_logs` | 登录、检索、采集、问答等操作审计 | 1 |
| `v_region_risk`（视图） | 地区风险分布 | 5 |

字段级说明见 [docs/backend-api.md](docs/backend-api.md)。

## 前端功能表

| 路由 | 可操作的功能 | 数据来源 |
| --- | --- | --- |
| `/` | 三维测绘仪与语料指标；切换三篇真实样本；跳转各功能页 | `GET /api/documents`（首屏语料） |
| `/library` | 检索标题与正文、来源分类、最低风险、发布时间排序、分页、展开节选/分析/原文、收藏 | `GET /api/documents`、`POST /api/favorites/:id/toggle` |
| `/keywords` | 词云选词，查看关联风险、业务环节、政策主题与文献 | 语料派生（关键词聚合） |
| `/analysis` | 合规主题玫瑰图、业务环节条形图、地域风险雷达、低风险率仪表盘，图表/数据双视图 | 语料派生（与后端同一套统计口径） |
| `/map` | 2D 地图缩放平移，3D 地球拖拽，按地区定位，共用地区/文献/风险面板 | 语料派生（地区聚合） |
| `/ask` | 服务端 RAG 召回后流式作答，展开引用核对原文，重试/清空 | `POST /api/ai/chat`（SSE） |
| `/account` | 注册/登录、查看资料与角色、我的收藏、退出登录 | `/api/auth/*`、`/api/favorites` |
| `/about` | 采集管线、标注体系、**后端与数据库实时面板**、技术栈、字段词典 | `GET /api/meta` |

接口不可用时前端自动降级为内置语料快照（侧栏标注「内置语料（接口离线）」），页面不会白屏。

## 部署

线上为单台阿里云轻量应用服务器（Ubuntu 24.04，公网 IP `121.43.101.202`），nginx 同域反代：

```
浏览器 → https://dongtaiwangzhan.top/zijinkuangye/       → /var/www/zijinkuangye（静态构建）
        https://dongtaiwangzhan.top/zijinkuangye/api/... → 127.0.0.1:8090（systemd: zijinkuangye-api）
```

| 文件 | 用途 |
| --- | --- |
| [`deploy/install-api.sh`](deploy/install-api.sh) | 部署/更新后端：解包、装依赖、生成密钥、建库、装 systemd 单元、健康检查 |
| [`deploy/apply-site.sh`](deploy/apply-site.sh) | 替换前端构建、写入 vhost、`nginx -t` 失败自动回滚 |
| [`deploy/vhost-dongtaiwangzhan.top.conf`](deploy/vhost-dongtaiwangzhan.top.conf) | 完整 nginx 站点配置（含两个子路径与 SSE 反代） |
| [`deploy/reset-demo-data.sh`](deploy/reset-demo-data.sh) | 重置演示数据（重建库 + 重新导入语料） |
| [`deploy/README.md`](deploy/README.md) | 部署步骤与排障清单 |

更新流程：

```bash
# 本地打包
npm run build
tar -czf app.tar.gz  -C server package.json src data/knowledge
tar -czf dist.tar.gz -C dist .

# 服务器执行
bash deploy/install-api.sh /root/deploy/app.tar.gz
bash deploy/apply-site.sh  /root/deploy/dist.tar.gz
```

## 测试与自检

```bash
npm test                     # 问答客户端 5 项单元测试（SSE 拆包、错误、取消）
npm run api                  # 另开终端启动后端
npm run verify:api           # 后端 73 项接口契约断言
npm run verify:api -- https://dongtaiwangzhan.top/zijinkuangye/api   # 对线上跑同一套断言
npm run build && npm run verify:build   # 前端构建体积预算
```

线上实测：接口契约 **73/73 通过**，8 条路由浏览器回归全部通过（无控制台错误）。

## 动效与组件

Motion V3 使用 **34 个** React Bits 免费 `JS-CSS` 组件，包括 `Stack`、`TiltedCard`、`FlipCard`、`PixelTransition`、`RotatingText`、`Magnet` 和 `TargetCursor`。同一次打开网站期间，每条路由首次进入时按节拍从空场出现，向下滚动会触发各区块的首次入场。标题翻起，短标签弹入，卡片扇开，整块面板沿轴展开。首页测绘仪组装后播放 12 秒轨道循环，离屏或切到后台时暂停。侧栏高亮沿同一图层滑动。系统减弱动效保留每条路由一次 140 ms 淡入及静态 3D 地区定位。标题使用本地 Noto Serif SC。

[动效清单](docs/motion-inventory.md) · [参考调研](docs/motion-references.md) · [基线与验收](docs/motion-audit.md) · [React Bits 组件目录](src/components/reactbits/CATALOG.md) · [截图](docs/screenshots/motion-v3/)

## 地图与问答

- 2D 使用 ECharts Canvas，3D 使用按需加载的原生 WebGL2。两者共用同源 GeoJSON；地图资源异常时仍可浏览地区文献，WebGL 故障时恢复 2D。
- 问答的检索在**服务端**完成：`POST /api/ai/chat` 先用中文 bigram 检索 SQLite 里的 30 篇文献（标题权重 10、关键词 5、摘要 3……），拼好系统提示词再调用 DeepSeek 并 SSE 回推。Key 可放在服务器环境变量 `DEEPSEEK_API_KEY`，也可由用户在 `/ask` 的「问答设置」里自带（仅存浏览器，后端只做转发、不落库）。
- 未配置 Key 时接口返回 `{"type":"error","message":"未配置 DeepSeek API Key…"}`，页面给出明确提示，其余功能不受影响。
