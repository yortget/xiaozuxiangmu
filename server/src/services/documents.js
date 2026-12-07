import { row, rows } from '../db/index.js'

/**
 * 平台分类定义（与服务端 SQL 条件一一对应）。
 * key 与前端 LibrarySidebar 的分类按钮保持一致。
 */
export const CATEGORY_DEFINITIONS = [
  { key: 'all', label: '全部文献', where: '1 = 1', args: [] },
  {
    key: 'policy',
    label: '政策法规',
    where: "(source_type LIKE '%政策%' OR source_type = '法律法规')",
    args: [],
  },
  { key: 'news', label: '行业动态', where: "source_type LIKE '%新闻%'", args: [] },
  { key: 'corporate', label: '企业公告', where: "source_type LIKE '%企业%'", args: [] },
  {
    key: 'mining',
    label: '矿业合规专题',
    where: `(category LIKE '%环保%' OR category LIKE '%供应链%' OR category LIKE '%外汇%' OR category LIKE '%关税%' OR category LIKE '%数据%'
            OR EXISTS (SELECT 1 FROM document_keywords dk JOIN keywords k ON k.id = dk.keyword_id
                       WHERE dk.document_id = documents.id
                         AND (k.name LIKE '%环保%' OR k.name LIKE '%供应链%' OR k.name LIKE '%外汇%'
                              OR k.name LIKE '%关税%' OR k.name LIKE '%数据%')))`,
    args: [],
  },
  {
    key: 'cross-border',
    label: '跨境投资布局',
    where: `(business_stage LIKE '%总部布局%' OR business_stage LIKE '%投资设立%'
            OR business_stage LIKE '%跨境结算%' OR business_stage LIKE '%海外贸易%')`,
    args: [],
  },
  {
    key: 'esg',
    label: 'ESG与绿色贸易',
    where: `(category LIKE '%ESG%' OR category LIKE '%环保%' OR category LIKE '%碳%' OR category LIKE '%CBAM%' OR category LIKE '%社区%'
            OR EXISTS (SELECT 1 FROM document_keywords dk JOIN keywords k ON k.id = dk.keyword_id
                       WHERE dk.document_id = documents.id
                         AND (k.name LIKE '%ESG%' OR k.name LIKE '%环保%' OR k.name LIKE '%碳%'
                              OR k.name LIKE '%CBAM%' OR k.name LIKE '%社区%')))`,
    args: [],
  },
]

export function getCategoryDefinition(key) {
  return CATEGORY_DEFINITIONS.find((item) => item.key === key) || CATEGORY_DEFINITIONS[0]
}

const SELECT_DOCUMENT = `
  SELECT id, title, source_type, region, country, business_stage, category, risk_level,
         summary, excerpt, analysis, analysis_result, source_name, source_url,
         publish_date, collect_date, created_at, updated_at
  FROM documents`

/** 把数据库行整理成前端使用的 JSON 结构（camelCase + 关键词数组） */
function shapeDocument(record, keywordMap) {
  if (!record) return null
  let analysisResult = null
  if (record.analysis_result) {
    try {
      analysisResult = JSON.parse(record.analysis_result)
    } catch {
      analysisResult = null
    }
  }
  return {
    id: record.id,
    title: record.title,
    sourceType: record.source_type,
    region: record.region,
    country: record.country,
    businessStage: record.business_stage,
    category: record.category,
    riskLevel: record.risk_level,
    keywords: keywordMap.get(record.id) || [],
    summary: record.summary,
    excerpt: record.excerpt,
    analysis: record.analysis,
    analysisResult,
    sourceName: record.source_name,
    sourceUrl: record.source_url,
    publishDate: record.publish_date,
    collectDate: record.collect_date,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  }
}

function keywordMapFor(ids) {
  const map = new Map()
  if (!ids.length) return map
  const placeholders = ids.map(() => '?').join(',')
  const found = rows(
    `SELECT dk.document_id, k.name
       FROM document_keywords dk
       JOIN keywords k ON k.id = dk.keyword_id
      WHERE dk.document_id IN (${placeholders})
      ORDER BY dk.document_id, dk.position, k.id`,
    ...ids,
  )
  for (const item of found) {
    const list = map.get(item.document_id) || []
    list.push(item.name)
    map.set(item.document_id, list)
  }
  return map
}

export function shapeDocuments(records) {
  const keywordMap = keywordMapFor(records.map((item) => item.id))
  return records.map((item) => shapeDocument(item, keywordMap))
}

/** 全量文献（带缓存，采集任务结束后可 invalidateCache 刷新） */
let cache = null

export function invalidateCache() {
  cache = null
}

export function allDocuments() {
  if (!cache) cache = shapeDocuments(rows(`${SELECT_DOCUMENT} ORDER BY id`))
  return cache
}

export function findDocument(id) {
  const record = row(`${SELECT_DOCUMENT} WHERE id = ?`, id)
  if (!record) return null
  return shapeDocuments([record])[0]
}

/**
 * 文本库检索：搜索词、分类、最低风险、排序、分页全部在数据库层完成。
 * @returns {{ items: object[], total: number, totalAll: number, page: number, pageSize: number, totalPages: number }}
 */
export function searchDocuments({
  search = '',
  category = 'all',
  risk = 0,
  sort = 'desc',
  page = 1,
  pageSize = 3,
} = {}) {
  const conditions = []
  const args = []
  const definition = getCategoryDefinition(category)
  conditions.push(`(${definition.where})`)

  const term = String(search || '').trim()
  if (term) {
    const like = `%${term}%`
    conditions.push(`(
      title LIKE ? OR source_type LIKE ? OR region LIKE ? OR country LIKE ?
      OR business_stage LIKE ? OR category LIKE ? OR summary LIKE ? OR excerpt LIKE ?
      OR analysis LIKE ? OR source_name LIKE ?
      OR EXISTS (SELECT 1 FROM document_keywords dk JOIN keywords k ON k.id = dk.keyword_id
                  WHERE dk.document_id = documents.id AND k.name LIKE ?)
    )`)
    args.push(like, like, like, like, like, like, like, like, like, like, like)
  }

  // 最低风险等级：0 全部 / 1 中及高 / 2 仅高
  if (risk >= 2) conditions.push("risk_level = '高'")
  else if (risk >= 1) conditions.push("risk_level IN ('高', '中')")

  const where = `WHERE ${conditions.join(' AND ')}`
  const order = sort === 'asc' ? 'ASC' : 'DESC'

  const total = row(`SELECT COUNT(*) AS total FROM documents ${where}`, ...args).total
  const totalAll = row('SELECT COUNT(*) AS total FROM documents').total

  const size = Math.min(Math.max(Number(pageSize) || 3, 1), 100)
  const totalPages = Math.max(1, Math.ceil(total / size))
  const currentPage = Math.min(Math.max(Number(page) || 1, 1), totalPages)
  const offset = (currentPage - 1) * size

  const records = rows(
    `${SELECT_DOCUMENT} ${where}
     ORDER BY COALESCE(publish_date, '') ${order}, id ${order}
     LIMIT ? OFFSET ?`,
    ...args,
    size,
    offset,
  )

  return {
    items: shapeDocuments(records),
    total,
    totalAll,
    page: currentPage,
    pageSize: size,
    totalPages,
  }
}

/** 概览指标（首页 / 文本库侧栏） */
export function documentStats() {
  const docs = allDocuments()
  const keywordNames = new Set()
  docs.forEach((doc) => doc.keywords.forEach((name) => keywordNames.add(name)))
  return {
    total: docs.length,
    sourceTypes: new Set(docs.map((doc) => doc.sourceType)).size,
    highRisk: docs.filter((doc) => doc.riskLevel === '高').length,
    regions: new Set(docs.map((doc) => doc.region)).size,
    keywords: keywordNames.size,
    avgKeywordsPerDoc: docs.length
      ? Number((docs.reduce((sum, doc) => sum + doc.keywords.length, 0) / docs.length).toFixed(1))
      : 0,
  }
}

/** 分类及计数（文本库左侧分类栏） */
export function categoryCounts() {
  return CATEGORY_DEFINITIONS.map((definition) => ({
    key: definition.key,
    label: definition.label,
    count: row(`SELECT COUNT(*) AS total FROM documents WHERE ${definition.where}`).total,
  }))
}

/** 关键词聚合（词云） */
export function keywordList(limit = 200) {
  return rows(
    `SELECT name, doc_count AS count FROM keywords WHERE doc_count > 0
      ORDER BY doc_count DESC, name ASC LIMIT ?`,
    limit,
  )
}

/** 指定关键词的关联文献与分组统计 */
export function keywordDetail(name) {
  const keyword = row('SELECT id, name, doc_count FROM keywords WHERE name = ?', name)
  if (!keyword) return null
  const records = rows(
    `${SELECT_DOCUMENT}
      WHERE id IN (SELECT document_id FROM document_keywords WHERE keyword_id = ?)
      ORDER BY COALESCE(publish_date, '') DESC`,
    keyword.id,
  )
  const docs = shapeDocuments(records)
  const groupBy = (field) => {
    const counter = new Map()
    for (const doc of docs) {
      const value = doc[field]
      if (value) counter.set(value, (counter.get(value) || 0) + 1)
    }
    return [...counter.entries()]
      .map(([label, count]) => ({ name: label, count }))
      .sort((left, right) => right.count - left.count)
  }
  const riskLevels = { 高: 0, 中: 0, 低: 0 }
  docs.forEach((doc) => {
    if (doc.riskLevel in riskLevels) riskLevels[doc.riskLevel] += 1
  })
  return {
    keyword: keyword.name,
    docCount: docs.length,
    riskLevels,
    businessStages: groupBy('businessStage'),
    categories: groupBy('category'),
    documents: docs,
  }
}

/** 合规地图：按地区的风险结构 */
export function regionData() {
  const riskOrder = { 高: 0, 中: 1, 低: 2 }
  const docs = allDocuments()
  const map = new Map()
  for (const doc of docs) {
    if (!map.has(doc.region)) {
      map.set(doc.region, {
        name: doc.region,
        count: 0,
        high: 0,
        medium: 0,
        low: 0,
        keywords: new Set(),
        docs: [],
      })
    }
    const region = map.get(doc.region)
    region.count += 1
    if (doc.riskLevel === '高') region.high += 1
    else if (doc.riskLevel === '中') region.medium += 1
    else region.low += 1
    doc.keywords.forEach((name) => region.keywords.add(name))
    region.docs.push({ id: doc.id, title: doc.title, riskLevel: doc.riskLevel })
  }
  return [...map.values()].map((region) => ({
    ...region,
    keywords: [...region.keywords].slice(0, 8),
    docs: region.docs.sort((left, right) => riskOrder[left.riskLevel] - riskOrder[right.riskLevel]),
  }))
}

/** 分析页四张图表的源数据 */
export function analysisOverview() {
  const docs = allDocuments()
  const countBy = (field) => {
    const counter = new Map()
    for (const doc of docs) {
      const value = doc[field]
      if (value) counter.set(value, (counter.get(value) || 0) + 1)
    }
    return [...counter.entries()].map(([name, value]) => ({ name, value }))
  }
  const total = docs.length
  const low = docs.filter((doc) => doc.riskLevel === '低').length
  const highMedium = docs.filter((doc) => doc.riskLevel === '高' || doc.riskLevel === '中').length
  const categories = countBy('category')
  const regions = regionData().map((region) => ({
    name: region.name,
    count: region.count,
    high: region.high,
    medium: region.medium,
    low: region.low,
    region: region.name,
  }))
  return {
    total,
    low,
    highMedium,
    lowPercentage: total ? Math.round((low * 100) / total) : 0,
    highMediumPercentage: total ? Math.round((highMedium * 100) / total) : 0,
    totalCategories: categories.length,
    categories,
    stages: countBy('businessStage'),
    regions,
    riskLevels: [
      { name: '高', value: docs.filter((doc) => doc.riskLevel === '高').length },
      { name: '中', value: docs.filter((doc) => doc.riskLevel === '中').length },
      { name: '低', value: low },
    ],
  }
}
