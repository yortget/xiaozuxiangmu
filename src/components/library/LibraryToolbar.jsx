import IconGlyph from './IconGlyph.jsx'
import '../../styles/library-toolbar.css'

export default function LibraryToolbar({ className = '', total, filteredTotal, activeLabel, sortOrder, onReset, onToggleSort }) {
  return (
    <section className={`library-toolbar ${className}`.trim()} aria-labelledby="library-title">
      <div>
        <h1 id="library-title">合规文献资料库</h1>
        <p>
          显示 {total} 条合规文献中的 {filteredTotal} 条 · 当前分类：{activeLabel}
        </p>
      </div>
      <div className="toolbar-actions">
        <button type="button" onClick={onReset}>
          <IconGlyph name="filter" />
          重置筛选
        </button>
        <button type="button" onClick={onToggleSort}>
          <IconGlyph name="sort" />
          {sortOrder === 'desc' ? '最新发布' : '最早发布'}
        </button>
      </div>
    </section>
  )
}
