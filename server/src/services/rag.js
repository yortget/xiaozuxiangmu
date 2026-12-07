import { allDocuments } from './documents.js'

/**
 * 与前端 src/services/rag.js 相同的字段权重与中文 bigram 分词，
 * 区别是索引建立在 SQLite 里的文献上，检索在服务端完成。
 */
const FIELD_WEIGHTS = {
  title: 10,
  keywords: 5,
  summary: 3,
  excerpt: 2,
  analysis: 2,
  sourceType: 1,
  category: 1,
  businessStage: 1,
  region: 1,
}

const CJK = /[\u4e00-\u9fff\u3400-\u4dbf]/

export function tokenize(text) {
  const lower = String(text || '').toLowerCase().trim()
  if (!lower) return []
  const tokens = new Set()
  for (let i = 0; i < lower.length - 1; i += 1) {
    const current = lower[i]
    const next = lower[i + 1]
    if (CJK.test(current) && CJK.test(next)) tokens.add(current + next)
  }
  lower
    .split(/[\s,，、。；;：:()（）/\\]+/)
    .filter((item) => item.length > 0)
    .forEach((item) => tokens.add(item))
  return [...tokens]
}

let index = null
let indexSize = -1

function getIndex() {
  const docs = allDocuments()
  if (index && indexSize === docs.length) return index
  index = docs.map((doc) => ({
    doc,
    fields: Object.fromEntries(
      Object.keys(FIELD_WEIGHTS).map((field) => {
        const raw = Array.isArray(doc[field]) ? doc[field].join(' ') : String(doc[field] ?? '')
        return [field, tokenize(raw)]
      }),
    ),
  }))
  indexSize = docs.length
  return index
}

export function invalidateRagIndex() {
  index = null
  indexSize = -1
}

/**
 * 检索与问题最相关的文献
 * @param {string} query
 * @param {{ maxResults?: number, minScore?: number }} options
 * @returns {{ doc: object, score: number }[]}
 */
export function retrieveRelevantDocs(query, { maxResults = 5, minScore = 0 } = {}) {
  const term = String(query || '').trim()
  if (!term) return []
  const queryTokens = tokenize(term.slice(0, 200))
  if (!queryTokens.length) return []

  const scored = getIndex().map(({ doc, fields }) => {
    let totalScore = 0
    for (const [fieldName, weight] of Object.entries(FIELD_WEIGHTS)) {
      const fieldTokens = fields[fieldName]
      if (!fieldTokens || !fieldTokens.length) continue
      let hits = 0
      for (const token of queryTokens) {
        if (fieldTokens.some((item) => item.includes(token) || token.includes(item))) hits += 1
      }
      totalScore += (hits / Math.max(1, fieldTokens.length)) * weight
    }
    return { doc, score: Number(totalScore.toFixed(4)) }
  })

  return scored
    .filter((item) => item.score > minScore)
    .sort((left, right) => right.score - left.score)
    .slice(0, maxResults)
}

/** 构造发给模型的系统提示词（引用服务端检索结果） */
export function buildSystemPrompt(sources) {
  if (!sources.length) {
    return `你是紫金矿业跨境合规文本平台的AI助手。当前用户的问题没有匹配到平台内的相关文献，请如实告知用户，并建议用户换个问法或查阅文本库。请使用中文回答，保持专业、简洁。`
  }
  const sections = sources.map(({ doc }, i) => {
    const suggestion = doc.analysisResult?.suggestion || ''
    return `【文献${i + 1}】${doc.title}
类型：${doc.sourceType} | 区域：${doc.region} | 风险：${doc.riskLevel}
摘要：${doc.summary}
分析：${doc.analysis}${suggestion ? `\n建议：${suggestion}` : ''}
来源：${doc.sourceName}`
  })
  return `你是紫金矿业跨境合规文本平台的AI助手。你的职责是基于平台内的合规文献，回答用户关于跨境矿业合规、海南自贸港政策、国际规则、ESG 等问题。

## 规则
1. 优先基于以下文献内容回答，引用时用【文献标题】标注
2. 文献不足以完整回答时，请如实说明并给出建议方向
3. 保持专业、准确、简洁的矿业合规叙事风格
4. 可在回答末尾提出 1-2 个延伸问题引导用户
5. 使用中文，正式但友好的语气

## 检索到的文献

${sections.join('\n\n')}

请基于以上文献回答用户问题。`
}

/** 精简引用信息，回传给前端展示（保留摘录与分析，便于前端展开核对原文） */
export function toCitationList(sources) {
  return sources.map(({ doc, score }) => ({
    id: doc.id,
    title: doc.title,
    sourceType: doc.sourceType,
    region: doc.region,
    riskLevel: doc.riskLevel,
    publishDate: doc.publishDate,
    sourceName: doc.sourceName,
    sourceUrl: doc.sourceUrl,
    summary: doc.summary,
    analysis: doc.analysis,
    keywords: doc.keywords,
    score,
  }))
}
