<template>
  <section class="keyword-cloud-section">
    <div class="section-header"><h2>特征词云图</h2><p>点击下方任意特征词以查看其合规风险分布与关联文献列表。</p></div>
    <div class="cloud-card">
      <div class="tags-wrapper">
        <button v-for="kw in sortedKeywords" :key="kw.name" type="button"
          class="cloud-tag" :class="[`weight-${getWeightClass(kw.count)}`, { 'is-active': activeKeyword === kw.name }]"
          @click="$emit('select-keyword', kw.name)">
          {{ kw.name }}<span class="tag-count">{{ kw.count }}</span>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({ keywords: { type: Array, required: true }, activeKeyword: { type: String, default: '' } })
defineEmits(['select-keyword'])
const sortedKeywords = computed(() => [...props.keywords].sort((a, b) => b.count - a.count))
const getWeightClass = (count) => { if (count >= 5) return 'high-max'; if (count === 4) return 'high'; if (count === 3) return 'medium-high'; if (count === 2) return 'medium'; return 'low' }
</script>

<style scoped>
.keyword-cloud-section { display: flex; flex-direction: column; gap: clamp(16px, 2.4vw, 24px); }
.section-header h2 { font-size: clamp(20px, 2.4vw, 26px); font-weight: 700; margin: 0 0 8px; color: var(--color-text); }
.section-header p { font-size: 13.5px; color: var(--color-muted); margin: 0; }

.tags-wrapper { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: clamp(10px, 1.6vw, 16px); max-width: 960px; }

.cloud-tag {
  position: relative; display: inline-flex; align-items: center; gap: 8px;
  border: 1px solid rgba(139, 105, 20, 0.12); background: rgba(139, 105, 20, 0.03);
  border-radius: 2px; color: #5a4e38; cursor: pointer; padding: 8px 16px;
  font-family: inherit; transition: transform 0.3s var(--ease-premium), background-color 0.3s var(--ease-premium), border-color 0.3s var(--ease-premium), box-shadow 0.3s var(--ease-premium), color 0.3s var(--ease-premium);
}

.weight-high-max { font-size: 19px; font-weight: 700; color: var(--color-gold); border-color: rgba(139, 105, 20, 0.3); background: rgba(139, 105, 20, 0.08); padding: 11px 22px; }
.weight-high { font-size: 17px; font-weight: 700; color: #7a5c10; border-color: rgba(139, 105, 20, 0.2); background: rgba(139, 105, 20, 0.05); padding: 10px 19px; }
.weight-medium-high { font-size: 15px; font-weight: 700; color: #5a4e38; padding: 9px 17px; }
.weight-medium { font-size: 13.5px; font-weight: 600; color: #6b5e4a; padding: 8px 15px; }
.weight-low { font-size: 12.5px; font-weight: 600; color: rgba(44, 36, 22, 0.45); padding: 7px 13px; }

.tag-count { display: inline-flex; align-items: center; justify-content: center; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 2px; background: rgba(139, 105, 20, 0.08); font-size: 10px; font-weight: 700; color: rgba(44, 36, 22, 0.45); transition: background-color 0.3s, color 0.3s; }

.cloud-tag:hover { transform: translateY(-2px) scale(1.03); border-color: rgba(139, 105, 20, 0.4); background: rgba(139, 105, 20, 0.1); color: #2c2416; box-shadow: 0 6px 20px rgba(44, 36, 22, 0.1); }
.cloud-tag:hover .tag-count { background: rgba(139, 105, 20, 0.18); color: #5a4e38; }

.weight-high-max:hover, .weight-high:hover { border-color: rgba(139, 105, 20, 0.55); background: rgba(139, 105, 20, 0.14); box-shadow: 0 8px 28px rgba(139, 105, 20, 0.15); }

.cloud-tag.is-active { background: var(--color-gold); border-color: var(--color-gold); color: #fefcf8; font-weight: 700; transform: translateY(-1px) scale(1.02); box-shadow: 0 8px 28px rgba(139, 105, 20, 0.25); }
.cloud-tag.is-active .tag-count { background: rgba(255, 255, 255, 0.2); color: rgba(255, 255, 255, 0.85); }
</style>
