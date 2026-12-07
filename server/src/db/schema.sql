-- ============================================================
-- 三亚紫金矿业跨境合规文本平台 · 数据库结构（SQLite）
-- 共 10 张业务表，覆盖用户、语料、关键词、采集、检索、问答与审计
-- ============================================================

PRAGMA foreign_keys = ON;

-- ------------------------------------------------------------
-- 1. users 用户表：注册、登录与角色鉴权
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  email         TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  display_name  TEXT    NOT NULL DEFAULT '',
  password_hash TEXT    NOT NULL,
  role          TEXT    NOT NULL DEFAULT 'viewer'
                CHECK (role IN ('viewer', 'researcher', 'admin')),
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  last_login_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);

-- ------------------------------------------------------------
-- 2. documents 合规文献主表：文本库、分析、地图的唯一数据源
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS documents (
  id              INTEGER PRIMARY KEY,
  title           TEXT NOT NULL,
  source_type     TEXT NOT NULL,            -- 政策文件 / 法律法规 / 行业新闻 / 企业公告 / 国际规则
  region          TEXT NOT NULL,            -- 海南自贸港 / 欧盟 / 东南亚 / 中国 ...
  country         TEXT NOT NULL DEFAULT '',
  business_stage  TEXT NOT NULL DEFAULT '', -- 总部布局 / 跨境结算 / 海外贸易 ...
  category        TEXT NOT NULL DEFAULT '', -- 税收政策 / 关税贸易 / 数据跨境 ...
  risk_level      TEXT NOT NULL DEFAULT '低'
                  CHECK (risk_level IN ('高', '中', '低')),
  summary         TEXT NOT NULL DEFAULT '',
  excerpt         TEXT NOT NULL DEFAULT '',
  analysis        TEXT NOT NULL DEFAULT '',
  analysis_result TEXT,                     -- JSON：mainTopic / compliancePoints / riskReason / suggestion
  source_name     TEXT NOT NULL DEFAULT '',
  source_url      TEXT NOT NULL DEFAULT '',
  publish_date    TEXT,
  collect_date    TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT
);

CREATE INDEX IF NOT EXISTS idx_documents_publish   ON documents (publish_date DESC);
CREATE INDEX IF NOT EXISTS idx_documents_risk      ON documents (risk_level);
CREATE INDEX IF NOT EXISTS idx_documents_region    ON documents (region);
CREATE INDEX IF NOT EXISTS idx_documents_category  ON documents (category);
CREATE INDEX IF NOT EXISTS idx_documents_stage     ON documents (business_stage);
CREATE INDEX IF NOT EXISTS idx_documents_srctype   ON documents (source_type);

-- ------------------------------------------------------------
-- 3. keywords 关键词字典：去重后的特征词与出现次数
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS keywords (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  name      TEXT    NOT NULL UNIQUE,
  doc_count INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_keywords_count ON keywords (doc_count DESC);

-- ------------------------------------------------------------
-- 4. document_keywords 文献·关键词多对多关联表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS document_keywords (
  document_id INTEGER NOT NULL REFERENCES documents (id) ON DELETE CASCADE,
  keyword_id  INTEGER NOT NULL REFERENCES keywords (id)  ON DELETE CASCADE,
  position    INTEGER NOT NULL DEFAULT 0,   -- 该关键词在原文标注中的顺序
  PRIMARY KEY (document_id, keyword_id)
);

CREATE INDEX IF NOT EXISTS idx_dk_keyword ON document_keywords (keyword_id);

-- ------------------------------------------------------------
-- 5. collection_tasks 文本采集任务：记录每一轮采集的来源、条数与状态
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS collection_tasks (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  name           TEXT    NOT NULL,
  source_channel TEXT    NOT NULL DEFAULT '',   -- 国务院政策库 / 欧盟 EUR-Lex / 企业公告 ...
  status         TEXT    NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending', 'running', 'success', 'failed')),
  document_count INTEGER NOT NULL DEFAULT 0,
  keyword_count  INTEGER NOT NULL DEFAULT 0,
  started_at     TEXT,
  finished_at    TEXT,
  note           TEXT    NOT NULL DEFAULT '',
  operator_id    INTEGER REFERENCES users (id) ON DELETE SET NULL,
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_collection_status ON collection_tasks (status);

-- ------------------------------------------------------------
-- 6. search_logs 检索日志：记录每一次文本库检索，用于热词统计
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS search_logs (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER REFERENCES users (id) ON DELETE SET NULL,
  query        TEXT    NOT NULL,
  category     TEXT    NOT NULL DEFAULT 'all',
  risk_level   TEXT    NOT NULL DEFAULT '',
  result_count INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_search_created ON search_logs (created_at DESC);

-- ------------------------------------------------------------
-- 7. chat_sessions AI 问答会话
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS chat_sessions (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       INTEGER REFERENCES users (id) ON DELETE CASCADE,
  title         TEXT    NOT NULL DEFAULT '新的合规问答',
  message_count INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON chat_sessions (user_id, updated_at DESC);

-- ------------------------------------------------------------
-- 8. chat_messages 问答消息（含命中的引文来源 JSON）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS chat_messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL REFERENCES chat_sessions (id) ON DELETE CASCADE,
  role       TEXT    NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content    TEXT    NOT NULL DEFAULT '',
  sources    TEXT,                          -- JSON：[{ id, title, riskLevel, score }]
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_messages_session ON chat_messages (session_id, id);

-- ------------------------------------------------------------
-- 9. favorites 收藏夹：登录用户对文献的个人标记
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS favorites (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users (id)     ON DELETE CASCADE,
  document_id INTEGER NOT NULL REFERENCES documents (id) ON DELETE CASCADE,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, document_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites (user_id, created_at DESC);

-- ------------------------------------------------------------
-- 10. audit_logs 操作审计日志：登录、检索、采集、问答等关键动作
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER,
  action     TEXT    NOT NULL,
  detail     TEXT    NOT NULL DEFAULT '',
  ip         TEXT    NOT NULL DEFAULT '',
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs (created_at DESC);

-- ------------------------------------------------------------
-- 视图：地区风险分布（合规地图与分析页共用）
-- ------------------------------------------------------------
CREATE VIEW IF NOT EXISTS v_region_risk AS
SELECT
  region,
  COUNT(*)                                        AS doc_count,
  SUM(CASE WHEN risk_level = '高' THEN 1 ELSE 0 END) AS high_count,
  SUM(CASE WHEN risk_level = '中' THEN 1 ELSE 0 END) AS medium_count,
  SUM(CASE WHEN risk_level = '低' THEN 1 ELSE 0 END) AS low_count
FROM documents
GROUP BY region;
