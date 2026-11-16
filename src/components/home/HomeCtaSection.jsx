import { Link } from 'react-router-dom'
import '../../styles/home-cta.css'

export default function HomeCtaSection() {
  return (
    <section className="cta-section">
      <div className="geo-divider" />
      <div className="cta-panel">
        <h2>
          <span className="cn-num">叁</span>开始构建跨境合规文本资料库
        </h2>
        <p>继续完善资料库、详情页和文本分析页，就可以形成完整的课程项目展示成果。</p>
        <div>
          <Link to="/library">进入资料库</Link>
          <Link to="/about">查看项目说明</Link>
        </div>
      </div>
    </section>
  )
}
