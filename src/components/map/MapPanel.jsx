
import { Link } from 'react-router-dom'
import AnimatedList from '../reactbits/AnimatedList.jsx'
import { useFxEnabled } from '../Fx.jsx'
import { coordinates } from './MapGlobe.jsx'

export default function MapPanel({ selected, onClose }) {
  const fx = useFxEnabled()

  return (
    <aside className="region-panel surface" data-entrance="slide" aria-labelledby="region-panel-title">
      <header className="region-panel-heading">
        <h2 id="region-panel-title">{selected?.name || '地区详情'}</h2>
        {selected && <button className="button" type="button" onClick={onClose} aria-label="关闭地区详情">×</button>}
      </header>
      {selected ? (
        <>
          <p className="region-meta">
            {selected.count} 篇文献
            {coordinates[selected.name] && ' · 参考坐标 ' + coordinates[selected.name].slice().reverse().map(value => value.toFixed(2) + '°').join(', ')}
          </p>
          <dl className="region-risk-summary">
            <div><dt>高风险</dt><dd>{selected.high}</dd></div>
            <div><dt>中风险</dt><dd>{selected.medium}</dd></div>
            <div><dt>低风险</dt><dd>{selected.low}</dd></div>
          </dl>
          {selected.keywords.length > 0 && (
            <div className="region-keywords" aria-label="关联关键词">
              {selected.keywords.map(keyword => <Link className="source-chip" key={keyword} to={'/library?search=' + encodeURIComponent(keyword)}>{keyword}</Link>)}
            </div>
          )}
          <h3>地区文献</h3>
          <AnimatedList
            key={selected.name} items={selected.docs} embedded enabled={fx} animateOnce animation="fade"
            theme="light" frame={false} width="100%" maxHeight="none" gap={4} showGradients={false}
            selectOnHover={false} enableArrowNavigation={false} className="document-stream region-documents"
            renderItem={doc => (
              <Link className="region-doc-link" to={'/library?search=' + encodeURIComponent(doc.title)}>
                <span>{doc.title}</span><small className={'region-risk-' + doc.riskLevel}>{doc.riskLevel}风险</small>
              </Link>
            )}
          />
        </>
      ) : <p className="region-meta">选择地图标记或上方地区，查看风险和相关文献。</p>}
    </aside>
  )
}
