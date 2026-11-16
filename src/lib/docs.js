import rawDocs from '../data/complianceDocs.json'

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

/** 资料库使用的标准化文献结构（等价于原 Library.vue 的 normalizedDocs） */
export const docs = rawDocs.map((doc) => ({
  ...doc,
  displayType: displayTypeMap[doc.sourceType] || doc.sourceType,
  tone: resolveTone(doc),
  tags: doc.keywords.slice(0, 3),
  keywordPreview: doc.keywords.slice(0, 4).join(', '),
  dateLabel: doc.publishDate,
  searchableText: [
    doc.title,
    doc.sourceType,
    doc.region,
    doc.country,
    doc.businessStage,
    doc.category,
    doc.riskLevel,
    doc.summary,
    doc.excerpt,
    doc.analysis,
    doc.sourceName,
    ...doc.keywords,
  ]
    .join(' ')
    .toLowerCase(),
}))

export const totalDocs = docs.length

export const categoryDefinitions = [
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

export const libraryCategories = categoryDefinitions.map((category) => ({
  key: category.key,
  label: category.label,
  match: category.match,
  count: docs.filter(category.match).length,
}))

export function getCategory(key) {
  return libraryCategories.find((category) => category.key === key) || libraryCategories[0]
}

/** 首页 / 文档洞察用的整体统计 */
export const libraryInsight = {
  total: docs.length,
  sourceTypes: new Set(docs.map((doc) => doc.sourceType)).size,
  highRisk: docs.filter((doc) => doc.riskLevel === '高').length,
}

/** 关键词聚合 */
export const keywordList = (() => {
  const map = new Map()
  rawDocs.forEach((doc) => {
    if (!Array.isArray(doc.keywords)) return
    doc.keywords.forEach((keyword) => {
      map.set(keyword, (map.get(keyword) || 0) + 1)
    })
  })
  return [...map.entries()].map(([name, count]) => ({ name, count }))
})()

export const topKeywords = [...keywordList].sort((a, b) => b.count - a.count).slice(0, 3)

export const avgKeywordsPerDoc = rawDocs.length
  ? (
      rawDocs.reduce((sum, doc) => sum + (doc.keywords ? doc.keywords.length : 0), 0) / rawDocs.length
    ).toFixed(1)
  : '0.0'

/** 按地区聚合（合规地图使用） */
export const regionData = (() => {
  const map = new Map()
  rawDocs.forEach((doc) => {
    if (!doc.region) return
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
    doc.keywords.forEach((keyword) => region.keywords.add(keyword))
    region.docs.push({ id: doc.id, title: doc.title, riskLevel: doc.riskLevel })
  })

  const order = { 高: 0, 中: 1, 低: 2 }
  return [...map.values()].map((region) => ({
    ...region,
    keywords: [...region.keywords].slice(0, 8),
    docs: region.docs.sort((a, b) => order[a.riskLevel] - order[b.riskLevel]),
  }))
})()

export { rawDocs }
