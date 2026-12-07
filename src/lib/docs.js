/**
 * 兼容层：早期页面直接从本模块读取内置语料。
 * 现在数据统一由 CorpusProvider（后端接口优先）提供，页面通过 useCorpus() 取数；
 * 这里的导出保留为内置快照，供不希望依赖接口的场景使用。
 */
import { fallbackCorpus, deriveCorpus, filterDocumentsLocally, displayTypeMap, resolveTone } from './corpus.js'

export { deriveCorpus, filterDocumentsLocally, displayTypeMap, resolveTone }

export const docs = fallbackCorpus.docs
export const totalDocs = fallbackCorpus.totalDocs
export const categoryDefinitions = fallbackCorpus.categoryDefinitions
export const libraryCategories = fallbackCorpus.libraryCategories
export const getCategory = fallbackCorpus.getCategory
export const libraryInsight = fallbackCorpus.libraryInsight
export const keywordList = fallbackCorpus.keywordList
export const topKeywords = fallbackCorpus.topKeywords
export const avgKeywordsPerDoc = fallbackCorpus.avgKeywordsPerDoc
export const regionData = fallbackCorpus.regionData
export const rawDocs = fallbackCorpus.rawDocs
