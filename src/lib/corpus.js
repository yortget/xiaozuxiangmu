import fallbackDocs from '../data/complianceDocs.json'
import { normalizeDocument } from './api.js'

export const displayTypeMap = {
  政策文件: '政策文件',
  政策解读: '政策解读',
  法律法规: '法律法规',
  行业新闻: '行业新闻',
  企业新闻: '企业新闻',
  企业报告: '企业报告',
  国际规则: '国际规则',
}

export function resolveTone(doc) {
  const keywordText = `${doc.category}${doc.keywords.join('')}`
  if (keywordText.includes('数据')) return 'data'
  if (['ESG', '环保', '碳', 'CBAM'].some((keyword) => keywordText.includes(keyword))) return 'esg'
  if (doc.sourceType === '国际规则') return 'global'
  if (doc.sourceType.includes('企业')) return 'corporate'
  if (doc.sourceType.includes('新闻')) return 'news'
  return 'policy'
}

const RISK_ORDER = { 高: 0, 中: 1, 低: 2 }
const RISK_VALUE = { 低: 0, 中: 1, 高: 2 }

/**
 * 单篇文献的展示字段：接口返回的原始数据与内置快照都走这里，
 * 保证卡片、标签、色调在两种数据源下完全一致。
 */
export function enrichDocument(doc) {
  const normalized = normalizeDocument(doc)
  return {
    ...normalized,
    displayType: displayTypeMap[normalized.sourceType] || normalized.sourceType,
    tone: resolveTone(normalized),
    tags: normalized.keywords.slice(0, 3),
    keywordPreview: normalized.keywords.slice(0, 4).join(', '),
    dateLabel: normalized.publishDate,
    searchableText: [
      normalized.title,
      normalized.sourceType,
      normalized.region,
      normalized.country,
      normalized.businessStage,
      normalized.category,
      normalized.riskLevel,
      normalized.summary,
      normalized.excerpt,
      normalized.analysis,
      normalized.sourceName,
      ...normalized.keywords,
    ]
      .join(' ')
      .toLowerCase(),
  }
}

/**
 * 把后端（或内置 JSON）的原始文献数组整理成各页面要用的派生数据。
 * 该函数是纯函数，接口返回与本地快照走同一套计算，保证界面数值一致。
 */
export function deriveCorpus(input) {
  const rawDocs = (Array.isArray(input) ? input : []).map(normalizeDocument)
  const docs = rawDocs.map(enrichDocument)

  const categoryDefinitions = [
    { key: 'all', label: '全部文献', match: () => true },
    {
      key: 'policy',
      label: '政策法规',
      match: (doc) => doc.sourceType.includes('政策') || doc.sourceType === '法律法规',
    },
    { key: 'news', label: '行业动态', match: (doc) => doc.sourceType.includes('新闻') },
    { key: 'corporate', label: '企业公告', match: (doc) => doc.sourceType.includes('企业') },
    {
      key: 'mining',
      label: '矿业合规专题',
      match: (doc) =>
        ['环保', '供应链', '外汇', '关税', '数据'].some(
          (keyword) => doc.category.includes(keyword) || doc.keywords.join('').includes(keyword),
        ),
    },
    {
      key: 'cross-border',
      label: '跨境投资布局',
      match: (doc) =>
        ['总部布局', '投资设立', '跨境结算', '海外贸易'].some((stage) =>
          doc.businessStage.includes(stage),
        ),
    },
    {
      key: 'esg',
      label: 'ESG与绿色贸易',
      match: (doc) =>
        ['ESG', '环保', '碳', 'CBAM', '社区'].some(
          (keyword) => doc.category.includes(keyword) || doc.keywords.join('').includes(keyword),
        ),
    },
  ]

  const libraryCategories = categoryDefinitions.map((category) => ({
    key: category.key,
    label: category.label,
    match: category.match,
    count: docs.filter(category.match).length,
  }))

  const getCategory = (key) =>
    libraryCategories.find((category) => category.key === key) || libraryCategories[0]

  const sourceTypeCount = new Set(docs.map((doc) => doc.sourceType)).size

  const libraryInsight = {
    total: docs.length,
    sourceTypes: sourceTypeCount,
    highRisk: docs.filter((doc) => doc.riskLevel === '高').length,
    regions: new Set(docs.map((doc) => doc.region)).size,
  }

  const keywordMap = new Map()
  rawDocs.forEach((doc) => {
    doc.keywords.forEach((keyword) => {
      keywordMap.set(keyword, (keywordMap.get(keyword) || 0) + 1)
    })
  })
  const keywordList = [...keywordMap.entries()].map(([name, count]) => ({ name, count }))
  const topKeywords = [...keywordList].sort((left, right) => right.count - left.count).slice(0, 3)

  const avgKeywordsPerDoc = rawDocs.length
    ? (
        rawDocs.reduce((sum, doc) => sum + doc.keywords.length, 0) / rawDocs.length
      ).toFixed(1)
    : '0.0'

  const regionMap = new Map()
  rawDocs.forEach((doc) => {
    if (!doc.region) return
    if (!regionMap.has(doc.region)) {
      regionMap.set(doc.region, {
        name: doc.region,
        count: 0,
        high: 0,
        medium: 0,
        low: 0,
        keywords: new Set(),
        docs: [],
      })
    }
    const region = regionMap.get(doc.region)
    region.count += 1
    if (doc.riskLevel === '高') region.high += 1
    else if (doc.riskLevel === '中') region.medium += 1
    else region.low += 1
    doc.keywords.forEach((keyword) => region.keywords.add(keyword))
    region.docs.push({ id: doc.id, title: doc.title, riskLevel: doc.riskLevel })
  })

  const regionData = [...regionMap.values()].map((region) => ({
    ...region,
    keywords: [...region.keywords].slice(0, 8),
    docs: region.docs.sort((left, right) => RISK_ORDER[left.riskLevel] - RISK_ORDER[right.riskLevel]),
  }))

  return {
    rawDocs,
    docs,
    totalDocs: docs.length,
    libraryCategories,
    categoryDefinitions,
    getCategory,
    libraryInsight,
    keywordList,
    topKeywords,
    avgKeywordsPerDoc,
    regionData,
    sourceTypes: [...new Set(rawDocs.map((doc) => doc.sourceType).filter(Boolean))],
    sourceNames: [...new Set(rawDocs.map((doc) => doc.sourceName).filter(Boolean))],
  }
}

/** 后端不可用时使用的内置语料，保证页面仍可浏览 */
export const fallbackCorpus = deriveCorpus(fallbackDocs)

/**
 * 本地筛选：与后端 searchDocuments 相同的过滤语义。
 * 仅在接口异常时作为降级路径使用。
 */
export function filterDocumentsLocally(
  corpus,
  { search = '', category = 'all', risk = 0, sort = 'desc', page = 1, pageSize = 3 } = {},
) {
  const selected = corpus.getCategory(category)
  const term = search.trim().toLowerCase()
  const filtered = corpus.docs
    .filter(selected.match)
    .filter((doc) => !risk || RISK_VALUE[doc.riskLevel] >= risk)
    .filter((doc) => !term || doc.searchableText.includes(term))
    .sort((left, right) => {
      const difference = new Date(left.publishDate).getTime() - new Date(right.publishDate).getTime()
      return sort === 'asc' ? difference : -difference
    })
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  return {
    items: filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    total: filtered.length,
    totalAll: corpus.docs.length,
    page: currentPage,
    pageSize,
    totalPages,
  }
}
