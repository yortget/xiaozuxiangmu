import docs from '../data/complianceDocs.json'

// ── 字段权重 ──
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

// ── 预建索引 ──
let tokenIndex = null

function buildTokenIndex() {
  tokenIndex = docs.map((doc) => ({
    id: doc.id,
    doc,
    fields: Object.fromEntries(
      Object.keys(FIELD_WEIGHTS).map((field) => {
        const raw = Array.isArray(doc[field])
          ? doc[field].join(' ')
          : String(doc[field] || '')
        return [field, tokenize(raw)]
      }),
    ),
  }))
}

/**
 * 分词：中文 bigram + 空格分词
 */
function tokenize(text) {
  const lower = text.toLowerCase().trim()
  if (!lower) return []

  const tokens = new Set()

  // 中文 bigram（重叠二字词）
  for (let i = 0; i < lower.length - 1; i++) {
    const ch = lower[i]
    const next = lower[i + 1]
    if (/[一-鿿㐀-䶿]/.test(ch) && /[一-鿿㐀-䶿]/.test(next)) {
      tokens.add(ch + next)
    }
  }

  // 空格/标点分词（命中英文关键词 + 数字）
  lower
    .split(/[\s,，、。；;：:()（）/\\]+/)
    .filter((t) => t.length > 0)
    .forEach((t) => tokens.add(t))

  return [...tokens]
}

/**
 * 检索相关文档
 * @param {string} query - 用户查询
 * @param {object} options
 * @returns {Array<{ doc: object, score: number }>}
 */
export function retrieveRelevantDocs(
  query,
  { maxResults = 5, minScore = 0 } = {},
) {
  if (!tokenIndex) buildTokenIndex()
  if (!query || !query.trim()) return []

  const queryTokens = tokenize(query.trim().slice(0, 200))
  if (queryTokens.length === 0) return []

  const scored = tokenIndex.map(({ doc, fields }) => {
    let totalScore = 0
    for (const [fieldName, weight] of Object.entries(FIELD_WEIGHTS)) {
      const fieldTokens = fields[fieldName]
      if (!fieldTokens || fieldTokens.length === 0) continue
      let matchCount = 0
      for (const qt of queryTokens) {
        if (fieldTokens.some((ft) => ft.includes(qt) || qt.includes(ft))) {
          matchCount++
        }
      }
      const fieldScore = (matchCount / Math.max(1, fieldTokens.length)) * weight
      totalScore += fieldScore
    }
    return { doc, score: totalScore }
  })

  return scored
    .filter((item) => item.score > minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults)
}
