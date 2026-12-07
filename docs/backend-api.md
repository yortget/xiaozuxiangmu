# 后端接口与数据库参考

- 接口基址（线上）：`https://dongtaiwangzhan.top/zijinkuangye/api`
- 接口基址（本机）：`http://127.0.0.1:8090/api`
- 运行时：Node.js 24 + Express 5
- 数据库：SQLite 3，`server/data/zijinkuangye.sqlite`（线上 `/opt/zijinkuangye-api/data/zijinkuangye.sqlite`），WAL 模式

## 一、约定

### 响应信封

```json
{ "code": 0, "message": "ok", "data": { } }
```

- `code = 0` 成功；非 0 为业务错误码（`40101` 未登录、`40103` 账号或密码错误、`40901` 用户名已存在、`42901` 请求过频、`40401` 文献不存在……）
- 列表接口额外带 `meta`：`total`、`totalAll`、`page`、`pageSize`、`totalPages` 以及筛选条件回显
- HTTP 状态码与业务语义一致：400 参数错误、401 未认证、403 权限不足、404 不存在、409 冲突、429 限流、500 服务端异常

### 认证

`Authorization: Bearer <token>`。令牌为 HS256 JWT，载荷 `{ uid, role, username, iat, exp }`，默认 12 小时有效（`TOKEN_TTL_SECONDS` 可调）。签名密钥来自环境变量 `JWT_SECRET`，缺失时使用开发默认值并打印告警。

角色：`viewer`（注册默认）→ `researcher` → `admin`。

### 限流与审计

`/api/auth/*` 每 IP 每分钟 20 次，`/api/ai/chat` 每 IP 每分钟 20 次（内存计数，`RATE_LIMIT_*` 可调）。登录、注册、收藏、采集、问答都会写入 `audit_logs`。

## 二、接口

完整清单也可直接读取 `GET /api/meta` 的 `data.endpoints`。分组说明：

### 1. 健康检查与元信息

| 方法 | 路径 | 权限 | 说明 |
| --- | --- | --- | --- |
| GET | `/api/` | 公开 | 接口基址的自述信息（直接用浏览器打开基址即可看到） |
| GET | `/api/health` | 公开 | 服务状态、版本、运行时长、Node 版本、文献数 |
| GET | `/api/meta` | 公开 | 技术栈、数据库表行数、22 条接口清单 |
| GET | `/api/overview` | 公开 | 概览统计 + 地区数 |

### 2. 认证

| 方法 | 路径 | 请求体 | 说明 |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | `{ username, email, password, displayName? }` | 用户名 3-24 位（中英文/数字/下划线/点/短横线），密码 ≥ 6 位 |
| POST | `/api/auth/login` | `{ account, password }` | `account` 可填用户名或邮箱 |
| GET | `/api/auth/me` | — | 返回用户资料与收藏数 |
| POST | `/api/auth/logout` | — | 记录审计日志（JWT 无状态，客户端丢弃令牌即可） |

### 3. 文献（文本库）

| 方法 | 路径 | 参数 | 说明 |
| --- | --- | --- | --- |
| GET | `/api/documents` | `search`、`category`、`risk`（0 全部／1 中及高／2 仅高）、`sort`（asc/desc）、`page`、`pageSize` | 搜索覆盖标题、类型、地区、国家、环节、主题、摘要、节选、分析、来源名与关键词表 |
| GET | `/api/documents/stats` | — | `total`、`sourceTypes`、`highRisk`、`regions`、`keywords`、`avgKeywordsPerDoc` |
| GET | `/api/documents/categories` | — | 7 个分类及计数（SQL 条件与前端标签一致） |
| GET | `/api/documents/hot-searches` | — | `search_logs` 聚合出的热词 |
| GET | `/api/documents/:id` | — | 单篇详情，附 `favoriteCount` |

`category` 取值：`all`、`policy`、`news`、`corporate`、`mining`、`cross-border`、`esg`。

### 4. 关键词

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/keywords?limit=200` | 关键词及出现次数，按次数降序 |
| GET | `/api/keywords/:name/related` | 该词的关联文献 + `riskLevels` / `businessStages` / `categories` 分组 |

### 5. 分析与地图

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/analysis/overview` | `categories`、`stages`、`regions`、`riskLevels`、`lowPercentage`、`highMediumPercentage` |
| GET | `/api/map/regions` | 每个地区的 `count/high/medium/low/keywords/docs` |

### 6. 收藏（需登录）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/favorites` | 我的收藏（文献标题、地区、风险、时间） |
| GET | `/api/favorites/ids` | 只返回 id 数组，供列表页批量标记 |
| POST | `/api/favorites/:documentId/toggle` | 幂等切换，返回 `{ documentId, favorited }` |
| DELETE | `/api/favorites/:documentId` | 直接删除 |

### 7. 文本采集任务

| 方法 | 路径 | 权限 | 说明 |
| --- | --- | --- | --- |
| GET | `/api/collection/tasks` | 公开 | 任务列表 + 汇总（总条数、命中文献、关键词数、最近完成时间、可选渠道） |
| POST | `/api/collection/tasks` | researcher / admin | `{ name, sourceChannel, note? }`，渠道取自政策法规库、国际规则库、行业资讯、企业信息披露、法律法规库 |
| POST | `/api/collection/tasks/:id/run` | 登录 | 按渠道统计命中文献并回写 `document_count` / `keyword_count`，状态 `pending → running → success` |

### 8. AI 问答

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/ai/status` | `serverKeyConfigured`、`keySource`（server/client）、模型列表、`maxSources`、`retrieval: "server"` |
| POST | `/api/ai/chat` | SSE 流式问答，见下 |
| GET | `/api/ai/sessions` | 我的会话列表（需登录） |
| GET | `/api/ai/sessions/:id` | 会话消息与引用（需登录） |

`POST /api/ai/chat` 请求体：

```json
{
  "message": "海南自贸港对矿业企业有哪些税收优惠？",
  "history": [{ "role": "user", "content": "……" }],
  "model": "deepseek-chat",
  "sessionId": null,
  "apiKey": "sk-……（可选，用户自带的 Key）"
}
```

处理流程：校验参数 → 服务端 bigram 检索召回最多 5 篇文献 → 拼系统提示词 → 新建/复用会话 → 调 DeepSeek 流式接口 → 逐帧推给浏览器 → 会话与引用落库。

SSE 事件（每帧一行 `data: {json}`，最后一帧 `data: [DONE]`）：

```
data: {"type":"sources","sources":[{...}],"sessionId":12}
data: {"type":"delta","content":"根据"}
data: {"type":"delta","content":"《海南自由贸易港…》"}
data: {"type":"done","content":"完整回答","sessionId":12,"messageId":34}
data: [DONE]
```

异常时先发 `{"type":"error","message":"…","code":40002}` 再关闭。未配置 Key 时 `code = 40002`，页面提示去「问答设置」填写。

## 三、数据库结构

建表脚本：[`server/src/db/schema.sql`](../server/src/db/schema.sql)。所有时间字段为 `TEXT`，格式 `YYYY-MM-DD HH:MM:SS`（UTC，SQLite `datetime('now')`）。

### users 用户表

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INTEGER | 主键，自增 |
| username | TEXT | 用户名，唯一（大小写不敏感） |
| email | TEXT | 邮箱，唯一 |
| display_name | TEXT | 显示名称，默认取用户名 |
| password_hash | TEXT | `scrypt$<salt-hex>$<hash-hex>`，不存明文 |
| role | TEXT | `viewer` / `researcher` / `admin`（CHECK 约束） |
| created_at | TEXT | 注册时间 |
| last_login_at | TEXT | 最近登录时间 |

### documents 合规文献主表

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INTEGER | 主键（沿用语料中的 1–30 编号） |
| title | TEXT | 文献标题 |
| source_type | TEXT | 信源类型：政策文件／政策解读／法律法规／行业新闻／企业公告／企业报告／国际规则 |
| region | TEXT | 地区（海南自贸港、欧盟、东南亚……） |
| country | TEXT | 国家 |
| business_stage | TEXT | 对应业务环节（总部布局、跨境结算、海外贸易……） |
| category | TEXT | 合规主题二级分类（税收政策、关税贸易、数据跨境……） |
| risk_level | TEXT | 风险等级 `高` / `中` / `低`（CHECK 约束） |
| summary | TEXT | 百字摘要 |
| excerpt | TEXT | 原文节选 |
| analysis | TEXT | 结合紫金矿业场景的合规分析 |
| analysis_result | TEXT | JSON：`mainTopic`、`compliancePoints[]`、`riskReason`、`suggestion` |
| source_name | TEXT | 来源机构/栏目名 |
| source_url | TEXT | 原文链接 |
| publish_date | TEXT | 发布时间 `YYYY-MM-DD` |
| collect_date | TEXT | 采集时间 |
| created_at / updated_at | TEXT | 入库与更新时间 |

索引：`publish_date`、`risk_level`、`region`、`category`、`business_stage`、`source_type`。

### keywords / document_keywords

| 表 | 字段 | 说明 |
| --- | --- | --- |
| keywords | `id`、`name`（唯一）、`doc_count` | 去重关键词与出现次数（seed 时由关联表汇总） |
| document_keywords | `document_id`、`keyword_id`、`position` | 多对多关联，联合主键；`position` 保留标注顺序 |

### collection_tasks 采集任务

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INTEGER | 主键 |
| name | TEXT | 任务名称 |
| source_channel | TEXT | 采集渠道 |
| status | TEXT | `pending` / `running` / `success` / `failed` |
| document_count | INTEGER | 命中文献数 |
| keyword_count | INTEGER | 涉及关键词数 |
| started_at / finished_at | TEXT | 开始/结束时间 |
| note | TEXT | 备注（执行后写入命中统计） |
| operator_id | INTEGER | 操作人 → `users.id` |
| created_at | TEXT | 创建时间 |

### search_logs 检索日志

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INTEGER | 主键 |
| user_id | INTEGER | 检索人（匿名可空） |
| query | TEXT | 检索词（同一来源 15 秒内同词只记一次） |
| category / risk_level | TEXT | 当时的筛选条件 |
| result_count | INTEGER | 命中条数 |
| created_at | TEXT | 检索时间 |

### chat_sessions / chat_messages 问答

| 表 | 字段 | 说明 |
| --- | --- | --- |
| chat_sessions | `id`、`user_id`、`title`、`message_count`、`created_at`、`updated_at` | 一次对话一个会话 |
| chat_messages | `id`、`session_id`、`role`（user/assistant/system）、`content`、`sources`（引用 JSON）、`created_at` | 消息与命中引用 |

### favorites 收藏

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INTEGER | 主键 |
| user_id | INTEGER | 用户 → `users.id`（级联删除） |
| document_id | INTEGER | 文献 → `documents.id`（级联删除） |
| created_at | TEXT | 收藏时间 |

唯一约束 `(user_id, document_id)`，重复收藏被数据库拒绝。

### audit_logs 审计

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INTEGER | 主键 |
| user_id | INTEGER | 操作人（可空） |
| action | TEXT | 动作标识：`auth.login`、`favorite.add`、`collection.run`、`ai.chat`…… |
| detail | TEXT | 明细（截断 500 字） |
| ip | TEXT | 来源 IP（读 `X-Forwarded-For`） |
| created_at | TEXT | 时间 |

### v_region_risk 视图

按 `region` 汇总 `doc_count`、`high_count`、`medium_count`、`low_count`，供地图与分析页核对口径。

## 四、环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `8090` | 监听端口 |
| `HOST` | `127.0.0.1` | 监听地址（由 nginx 反代，不直接对外） |
| `NODE_ENV` | `development` | `production` 时打印安全建议 |
| `DB_PATH` | `server/data/zijinkuangye.sqlite` | 数据库文件路径 |
| `CORPUS_PATH` | `server/data/knowledge/complianceDocs.json` | seed 用的语料快照 |
| `JWT_SECRET` | 开发默认值 | **生产必须设置**，安装脚本会生成 32 字节随机值 |
| `TOKEN_TTL_SECONDS` | `43200` | 令牌有效期（12 小时） |
| `DEEPSEEK_API_KEY` | 空 | 配置后由后端代持 Key，用户无需自带 |
| `DEEPSEEK_MODEL` | `deepseek-chat` | 默认模型 |
| `RAG_MAX_SOURCES` | `5` | 每轮召回文献数 |
| `RATE_LIMIT_AUTH` / `RATE_LIMIT_CHAT` | `20` / `20` | 每 IP 每分钟次数 |
| `CORS_ORIGIN` | 空 | 同源部署留空；本地前后端分端口调试时填前端地址 |
