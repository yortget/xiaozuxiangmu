<template>
  <main class="keywords-page">
    <SubpageBgVideo src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260525_052706_d2e390fd-1846-4fe7-a4d8-8d2f1c875358.mp4" />
    <div class="keywords-shell">
      <KeywordHeader class="keywords-motion reveal-header" :total-keywords="totalKeywords" :avg-keywords="avgKeywords" :top-keywords="topKeywords" />
      <KeywordCloud class="keywords-motion reveal-cloud" :keywords="keywordsList" :active-keyword="activeKeyword" @select-keyword="handleKeywordSelect" />
      <KeywordDashboard class="keywords-motion reveal-dashboard" :keyword="activeKeyword" :doc-count="dashboardData.docCount" :risk-levels="dashboardData.riskLevels" :business-stages="dashboardData.businessStages" :categories="dashboardData.categories" />
      <KeywordRelatedList class="keywords-motion reveal-list" :keyword="activeKeyword" :docs="relatedDocs" />
    </div>
    <LibraryFooter />
  </main>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import docs from '../data/complianceDocs.json'
import SubpageBgVideo from '../components/gonggongzujian/SubpageBgVideo.vue'
import LibraryFooter from '../components/library/LibraryFooter.vue'
import KeywordHeader from '../components/keywords/KeywordHeader.vue'
import KeywordCloud from '../components/keywords/KeywordCloud.vue'
import KeywordDashboard from '../components/keywords/KeywordDashboard.vue'
import KeywordRelatedList from '../components/keywords/KeywordRelatedList.vue'

const search = ref('')
const activeKeyword = ref('')

const keywordsList = computed(() => {
  const map = {}
  docs.forEach(doc => { if (doc.keywords && Array.isArray(doc.keywords)) { doc.keywords.forEach(kw => { map[kw] = (map[kw] || 0) + 1 }) } })
  return Object.entries(map).map(([name, count]) => ({ name, count }))
})
const totalKeywords = computed(() => keywordsList.value.length)
const topKeywords = computed(() => [...keywordsList.value].sort((a, b) => b.count - a.count).slice(0, 3))
const avgKeywords = computed(() => {
  if (!docs.length) return '0.0'
  const total = docs.reduce((sum, doc) => sum + (doc.keywords ? doc.keywords.length : 0), 0)
  return (total / docs.length).toFixed(1)
})
const relatedDocs = computed(() => { if (!activeKeyword.value) return []; return docs.filter(doc => doc.keywords && doc.keywords.includes(activeKeyword.value)) })
const dashboardData = computed(() => {
  if (!activeKeyword.value || !relatedDocs.value.length) return { docCount: 0, riskLevels: { 高: 0, 中: 0, 低: 0 }, businessStages: [], categories: [] }
  const list = relatedDocs.value
  const riskLevels = { 高: 0, 中: 0, 低: 0 }
  const stagesMap = {}, catsMap = {}
  list.forEach(doc => {
    if (doc.riskLevel in riskLevels) riskLevels[doc.riskLevel]++; else riskLevels[doc.riskLevel] = 1
    if (doc.businessStage) stagesMap[doc.businessStage] = (stagesMap[doc.businessStage] || 0) + 1
    if (doc.category) catsMap[doc.category] = (catsMap[doc.category] || 0) + 1
  })
  const businessStages = Object.entries(stagesMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
  const categories = Object.entries(catsMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
  return { docCount: list.length, riskLevels, businessStages, categories }
})
const handleKeywordSelect = (kw) => { activeKeyword.value = kw }

const observedElements = new WeakSet()
let revealObserver
const setupKeywordsMotion = () => {
  if (typeof window === 'undefined') return
  const targets = document.querySelectorAll('.keywords-page .keywords-motion')
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const canObserve = 'IntersectionObserver' in window
  if (reduceMotion || !canObserve) { targets.forEach(el => el.classList.add('is-visible')); return }
  if (!revealObserver) { revealObserver = new IntersectionObserver((entries) => { entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver?.unobserve(entry.target) } }) }, { threshold: 0.08, rootMargin: '100px 0px 100px 0px' }) }
  targets.forEach(el => { if (!(el instanceof HTMLElement) || observedElements.has(el)) return; observedElements.add(el); revealObserver.observe(el) })
}
onMounted(async () => { await nextTick(); setupKeywordsMotion(); if (topKeywords.value.length > 0) activeKeyword.value = topKeywords.value[0].name })
onBeforeUnmount(() => { revealObserver?.disconnect() })
</script>

<style scoped>
.keywords-page { position: relative; min-height: 100vh; overflow: hidden; color: var(--color-text); }
.keywords-page::before { position: fixed; inset: 0; z-index: 0; pointer-events: none; background-image: linear-gradient(rgba(139, 105, 20, 0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(139, 105, 20, 0.025) 1px, transparent 1px); background-size: 80px 80px; mask-image: linear-gradient(180deg, #000 0%, rgba(0, 0, 0, 0.76) 50%, transparent 100%); content: ''; }
.keywords-shell { position: relative; z-index: 1; width: min(1440px, calc(100% - 48px)); margin: 0 auto; padding: clamp(60px, 8vw, 100px) 0 92px; }
.keywords-motion { opacity: 0; filter: blur(8px); transform: translate3d(0, 26px, 0) scale(0.99); transition: opacity 0.76s var(--ease-premium), filter 0.76s var(--ease-premium), transform 0.76s var(--ease-premium); will-change: opacity, filter, transform; }
.keywords-motion.is-visible { opacity: 1; filter: blur(0); transform: translate3d(0, 0, 0) scale(1); }
.reveal-header { transition-delay: 50ms; } .reveal-cloud { transition-delay: 150ms; } .reveal-dashboard { transition-delay: 250ms; } .reveal-list { transition-delay: 350ms; }
@media (max-width: 700px) { .keywords-shell { width: min(1440px, calc(100% - 32px)); } }
</style>
