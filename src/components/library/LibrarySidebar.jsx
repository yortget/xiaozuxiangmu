import { Link } from 'react-router-dom'
import IconGlyph from './IconGlyph.jsx'
import '../../styles/library-sidebar.css'

export default function LibrarySidebar({ className = '', categories, activeCategory, insight, onSelectCategory }) {
  return (
    <aside className={`library-sidebar ${className}`.trim()}>
      <div className="sidebar-sticky">
        <section className="category-panel" aria-labelledby="category-title">
          <h2 id="category-title">文献分类</h2>
          <div className="category-list">
            {categories.map((category) => (
              <button
                key={category.key}
                type="button"
                className={`category-button${category.key === activeCategory ? ' is-active' : ''}`}
                aria-pressed={category.key === activeCategory}
                onClick={() => onSelectCategory(category.key)}
              >
                <span>{category.label}</span>
                <small>{category.count}</small>
                <IconGlyph name="chevron-right" />
              </button>
            ))}
          </div>
        </section>

        <section className="insight-card">
          <div className="insight-copy">
            <h3>语料概览</h3>
            <p>
              {insight.total} 条公开文本，覆盖 {insight.sourceTypes} 类资料来源；高风险样本{' '}
              {insight.highRisk} 条。
            </p>
            <Link to="/keywords">
              了解更多
              <IconGlyph name="arrow-right" />
            </Link>
          </div>
          <div className="insight-visual" aria-hidden="true">
            <IconGlyph name="analytics" />
          </div>
        </section>
      </div>
    </aside>
  )
}
