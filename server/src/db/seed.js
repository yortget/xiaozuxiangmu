import { readFileSync } from 'node:fs'
import { config } from '../config.js'
import { closeDb, openDb, row, run, transaction } from './index.js'
import { migrate } from './index.js'
import { hashPassword } from '../lib/password.js'

/** 演示账号：密码满足 6 位以上，角色覆盖三种权限 */
const DEMO_USERS = [
  {
    username: 'admin',
    email: 'admin@zijinkuangye.top',
    displayName: '系统管理员',
    password: 'Zijin@2026',
    role: 'admin',
  },
  {
    username: 'yanjiu',
    email: 'yanjiu@zijinkuangye.top',
    displayName: '合规研究员',
    password: 'Yanjiu@2026',
    role: 'researcher',
  },
  {
    username: 'visitor',
    email: 'visitor@zijinkuangye.top',
    displayName: '访客账号',
    password: 'Visitor@2026',
    role: 'viewer',
  },
]

function loadCorpus() {
  const raw = readFileSync(config.corpusPath, 'utf8')
  const parsed = JSON.parse(raw)
  if (!Array.isArray(parsed) || !parsed.length) throw new Error('语料文件为空或格式不正确')
  return parsed
}

function insertDocuments(corpus) {
  return transaction((db) => {
    db.exec('DELETE FROM document_keywords')
    db.exec('DELETE FROM documents')
    db.exec('DELETE FROM keywords')

    const insertDocument = db.prepare(`
      INSERT INTO documents (
        id, title, source_type, region, country, business_stage, category, risk_level,
        summary, excerpt, analysis, analysis_result, source_name, source_url,
        publish_date, collect_date, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`)
    const insertKeyword = db.prepare('INSERT INTO keywords (name) VALUES (?)')
    const insertRelation = db.prepare(
      'INSERT OR IGNORE INTO document_keywords (document_id, keyword_id, position) VALUES (?, ?, ?)',
    )

    const keywordIds = new Map()
    let relations = 0

    for (const doc of corpus) {
      insertDocument.run(
        doc.id,
        doc.title,
        doc.sourceType,
        doc.region,
        doc.country || '',
        doc.businessStage || '',
        doc.category || '',
        doc.riskLevel || '低',
        doc.summary || '',
        doc.excerpt || '',
        doc.analysis || '',
        JSON.stringify(doc.analysisResult || {}),
        doc.sourceName || '',
        doc.sourceUrl || '',
        doc.publishDate || null,
        doc.collectDate || null,
      )

      const seen = new Set()
      ;(doc.keywords || []).forEach((rawName, index) => {
        const name = String(rawName || '').trim()
        if (!name || seen.has(name)) return
        seen.add(name)
        let keywordId = keywordIds.get(name)
        if (!keywordId) {
          const inserted = insertKeyword.run(name)
          keywordId = Number(inserted.lastInsertRowid)
          keywordIds.set(name, keywordId)
        }
        insertRelation.run(doc.id, keywordId, index)
        relations += 1
      })
    }

    db.exec(`
      UPDATE keywords
         SET doc_count = (SELECT COUNT(*) FROM document_keywords dk WHERE dk.keyword_id = keywords.id)`)
    db.exec(`
      DELETE FROM keywords WHERE id NOT IN (SELECT DISTINCT keyword_id FROM document_keywords)`)

    return {
      documents: corpus.length,
      keywords: keywordIds.size,
      relations,
    }
  })
}

function insertCollectionTasks(corpus, operatorId) {
  const countByType = (type) => corpus.filter((doc) => doc.sourceType === type).length
  const keywordCount = row('SELECT COUNT(*) AS total FROM keywords').total
  const tasks = [
    {
      name: '海南自贸港政策库 · 第 3 轮全量采集',
      channel: '政策法规库',
      status: 'success',
      documents: countByType('政策文件') + countByType('政策解读'),
      keywords: keywordCount,
      note: '抓取海南自贸港官网与国务院政策库，命中政策文件与解读条目',
    },
    {
      name: '欧盟 CBAM 与供应链尽职调查规则同步',
      channel: '国际规则库 (EUR-Lex / WTO)',
      status: 'success',
      documents: countByType('国际规则'),
      keywords: Math.max(1, Math.round(keywordCount * 0.4)),
      note: '同步 EUR-Lex 与 WTO 公开规则文本',
    },
    {
      name: '重点矿企信息披露季度采集',
      channel: '企业信息披露',
      status: 'success',
      documents: countByType('企业公告') + countByType('企业报告'),
      keywords: Math.max(1, Math.round(keywordCount * 0.5)),
      note: '采集紫金矿业等企业公告与社会责任报告',
    },
    {
      name: '矿业行业资讯周度采集',
      channel: '行业资讯',
      status: 'success',
      documents: countByType('行业新闻'),
      keywords: Math.max(1, Math.round(keywordCount * 0.3)),
      note: '行业媒体与交易所公告',
    },
  ]

  for (const task of tasks) {
    run(
      `INSERT INTO collection_tasks
         (name, source_channel, status, document_count, keyword_count, started_at, finished_at, note, operator_id)
       VALUES (?, ?, ?, ?, ?, datetime('now', '-2 days'), datetime('now', '-2 days'), ?, ?)`,
      task.name,
      task.channel,
      task.status,
      task.documents,
      task.keywords,
      task.note,
      operatorId,
    )
  }
  return tasks.length
}

function upsertUsers() {
  let created = 0
  for (const user of DEMO_USERS) {
    const existing = row('SELECT id FROM users WHERE username = ?', user.username)
    if (existing) continue
    run(
      'INSERT INTO users (username, email, display_name, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      user.username,
      user.email,
      user.displayName,
      hashPassword(user.password),
      user.role,
    )
    created += 1
  }
  return created
}

function seed() {
  openDb()
  migrate()

  const corpus = loadCorpus()
  const inserted = insertDocuments(corpus)
  const users = upsertUsers()
  const admin = row("SELECT id FROM users WHERE username = 'admin'")
  const tasks = insertCollectionTasks(corpus, admin?.id ?? null)
  run(
    `INSERT INTO audit_logs (user_id, action, detail, ip) VALUES (?, ?, ?, ?)`,
    admin?.id ?? null,
    'seed',
    `导入语料 ${inserted.documents} 篇、关键词 ${inserted.keywords} 个`,
    '127.0.0.1',
  )

  console.log('──────────────────────────────────────────────')
  console.log('[seed] 语料快照 :', config.corpusPath)
  console.log('[seed] 数据库   :', config.dbPath)
  console.log(`[seed] 文献      : ${inserted.documents} 篇`)
  console.log(`[seed] 关键词    : ${inserted.keywords} 个（关联 ${inserted.relations} 条）`)
  console.log(`[seed] 采集任务  : ${tasks} 条`)
  console.log(`[seed] 新增用户  : ${users} 个（已存在则跳过）`)
  console.log('[seed] 演示账号  :')
  for (const user of DEMO_USERS) console.log(`         ${user.username} / ${user.password}  (${user.role})`)
  console.log('──────────────────────────────────────────────')
  closeDb()
}

seed()
