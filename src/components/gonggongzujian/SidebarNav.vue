<template>
  <nav class="sidebar" :class="{ 'is-expanded': expanded }" @mouseenter="expanded = true" @mouseleave="expanded = false">
    <div class="sidebar-inner">
      <!-- Logo -->
      <RouterLink class="sidebar-brand" to="/">
        <span class="brand-icon">紫</span>
        <span class="brand-text">紫金矿业<br/>合规平台</span>
      </RouterLink>

      <!-- Nav items -->
      <div class="sidebar-nav">
        <RouterLink to="/" class="nav-item" title="首页">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          <span>首页</span>
        </RouterLink>
        <RouterLink to="/library" class="nav-item" title="文本库">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          <span>文本库</span>
        </RouterLink>
        <RouterLink to="/keywords" class="nav-item" title="关键词">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
          <span>关键词</span>
        </RouterLink>
        <RouterLink to="/analysis" class="nav-item" title="分析">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          <span>分析</span>
        </RouterLink>
        <RouterLink to="/map" class="nav-item" title="合规地图">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="10" r="4"/><path d="M12 2C7.58 2 4 5.58 4 10c0 5.6 7 11 8 11s8-5.4 8-11c0-4.42-3.58-8-8-8z"/></svg>
          <span>合规地图</span>
        </RouterLink>
        <RouterLink to="/ask" class="nav-item" title="AI问答">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="13" cy="10" r="1" fill="currentColor"/><circle cx="17" cy="10" r="1" fill="currentColor"/></svg>
          <span>AI问答</span>
        </RouterLink>
        <RouterLink to="/about" class="nav-item" title="关于">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <span>关于</span>
        </RouterLink>
      </div>

      <!-- Bottom actions -->
      <div class="sidebar-bottom">
        <div class="search-area" :class="{ 'is-active': searchOpen }">
          <form class="search-form" @submit.prevent="doSearch">
            <input
              ref="searchInputRef"
              v-model="searchQuery"
              type="search"
              class="search-input"
              placeholder="搜索合规文本…"
              @blur="onSearchBlur"
              @keydown.escape="closeSearch"
            />
          </form>
          <button class="nav-item" title="搜索" @click="toggleSearch">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <span>搜索</span>
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const expanded = ref(false)
const searchOpen = ref(false)
const searchQuery = ref('')
const searchInputRef = ref(null)

function toggleSearch() {
  searchOpen.value = !searchOpen.value
  if (searchOpen.value) {
    nextTick(() => {
      searchInputRef.value?.focus()
    })
  } else {
    searchQuery.value = ''
  }
}

function closeSearch() {
  searchOpen.value = false
  searchQuery.value = ''
}

function onSearchBlur() {
  if (!searchQuery.value.trim()) {
    closeSearch()
  }
}

function doSearch() {
  const query = searchQuery.value.trim()
  if (!query) return
  closeSearch()
  router.push({ path: '/library', query: { search: query } })
}
</script>

<style scoped>
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 20;
  width: 64px;
  background: #2c2416;
  border-right: 1px solid rgba(139, 105, 20, 0.2);
  overflow: hidden;
  transition: width 0.28s var(--ease-premium);
}

.sidebar.is-expanded {
  width: 220px;
}

.sidebar-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px 0;
}

/* Brand */
.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 18px;
  margin-bottom: 42px;
  text-decoration: none;
  white-space: nowrap;
}

.brand-icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 2px;
  background: rgba(123, 94, 167, 0.18);
  color: #7b5ea7;
  font-family: "Noto Serif SC", serif;
  font-size: 18px;
  font-weight: 700;
  flex-shrink: 0;
}

.brand-text {
  color: rgba(123, 94, 167, 0.7);
  font-family: "Noto Serif SC", serif;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.5;
  opacity: 0;
  transition: opacity 0.2s;
}

.sidebar.is-expanded .brand-text {
  opacity: 1;
}

/* Nav items */
.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0 12px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 16px;
  height: 48px;
  padding: 0 8px;
  border: 0;
  border-radius: 2px;
  background: transparent;
  color: rgba(242, 239, 230, 0.55);
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.2s, background 0.2s;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
}

.nav-item svg {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}

.nav-item span {
  opacity: 0;
  transition: opacity 0.15s;
}

.sidebar.is-expanded .nav-item span {
  opacity: 1;
}

.nav-item:hover {
  color: #f2efe6;
  background: rgba(139, 105, 20, 0.15);
}

.nav-item.router-link-active {
  color: var(--color-gold);
  background: rgba(139, 105, 20, 0.12);
}

/* Bottom */
.sidebar-bottom {
  padding: 0 12px;
  margin-top: auto;
}

/* Search */
.search-area {
  position: relative;
}

.search-form {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 52px;
  z-index: 2;
  opacity: 0;
  transform: translateY(6px);
  pointer-events: none;
  transition: opacity 0.22s var(--ease-premium), transform 0.22s var(--ease-premium);
}

.search-area.is-active .search-form {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}

.search-input {
  width: 100%;
  min-height: 42px;
  padding: 0 14px;
  border: 1px solid rgba(139, 105, 20, 0.35);
  border-radius: 2px;
  background: #3d3626;
  color: #f2efe6;
  font-size: 13px;
  font-weight: 600;
  outline: none;
  transition: border-color 0.25s var(--ease-premium), background 0.25s var(--ease-premium);
}

.search-input::placeholder {
  color: rgba(242, 239, 230, 0.35);
  font-weight: 400;
}

.search-input:focus {
  border-color: var(--color-gold);
  background: #4a4030;
}
</style>
