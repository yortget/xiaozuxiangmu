import { Link } from 'react-router-dom'
import '../../styles/home-footer.css'

export default function HomeFooter({ id }) {
  return (
    <footer className="home-footer" id={id}>
      <div className="geo-divider" />
      <div className="footer-body">
        <strong>紫金矿业跨境合规平台</strong>
        <p>面向课程项目的跨境矿业合规文本采集、分析与可视化展示原型</p>
        <nav aria-label="页脚导航">
          <Link to="/">首页</Link>
          <Link to="/library">文本库</Link>
          <Link to="/analysis">分析</Link>
          <Link to="/about">关于</Link>
        </nav>
        <small>2026 Sanya Zijin Mining Cross-border Compliance Platform</small>
      </div>
      <span className="watermark-seal" aria-hidden="true">
        紫金
      </span>
    </footer>
  )
}
