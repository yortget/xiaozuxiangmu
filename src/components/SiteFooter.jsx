
import { Link } from 'react-router-dom'
import { rawDocs } from '../lib/docs.js'
import LoopStrip from './LoopStrip.jsx'
import '../styles/site-footer.css'

const sourceTypes = [...new Set(rawDocs.map(doc => doc.sourceType).filter(Boolean))]
const sourceNames = [...new Set(rawDocs.map(doc => doc.sourceName).filter(Boolean))]

export default function SiteFooter({ id }) {
  return (
    <footer className="site-footer" id={id}>
      <div className="page-container footer-content">
        <div className="footer-identity" data-entrance="rise">
          <Link to="/about">三亚紫金矿业跨境合规文本平台</Link>
          <p>课程研究项目 · 公开合规文献语料</p>
        </div>
        <div className="footer-sources" data-entrance="unroll">
          <h2>语料来源</h2>
          <LoopStrip label="资料来源类型" items={sourceTypes} />
          <details className="source-disclosure">
            <summary>查看来源名称</summary>
            <ul>{sourceNames.map(source => <li key={source}>{source}</li>)}</ul>
          </details>
        </div>
      </div>
    </footer>
  )
}
