import { Link } from 'react-router-dom'
import SplitText from '../reactbits/SplitText.jsx'
import ShinyText from '../reactbits/ShinyText.jsx'
import '../../styles/hero-center.css'

export default function HeroCenter() {
  return (
    <section className="hero-center" aria-labelledby="home-title">
      <div className="hero-title-group">
        <ShinyText
          className="hero-label"
          text="三亚紫金矿业 · 跨境合规"
          color="#8b6914"
          shineColor="#f6d98a"
          speed={3.4}
          delay={1.2}
          angle={110}
          shineWidth={28}
          glow={0.35}
          trigger="view"
        />

        <h1 id="home-title">
          <SplitText
            text="矿业合规"
            tag="span"
            className="hero-line"
            splitType="chars"
            delay={70}
            duration={1.15}
            ease="power3.out"
            from={{ opacity: 0, yPercent: 110 }}
            to={{ opacity: 1, yPercent: 0 }}
            threshold={0.05}
            trigger="load"
            textAlign="left"
          />
          <br />
          <SplitText
            text="文本智析"
            tag="span"
            className="hero-line hero-line-accent"
            splitType="chars"
            delay={88}
            duration={1.25}
            ease="power3.out"
            from={{ opacity: 0, yPercent: 110 }}
            to={{ opacity: 1, yPercent: 0 }}
            threshold={0.05}
            trigger="load"
            textAlign="left"
          />
        </h1>

        <p>
          面向海南自贸港与全球矿业运营场景，汇集公开政策、企业公告、国际规则与风险案例。
        </p>

        <div className="hero-actions">
          <Link className="primary-action" to="/library">
            进入资料库
          </Link>
          <Link className="secondary-action" to="/#stats">
            浏览概览
          </Link>
        </div>

        <div className="vertical-caption" aria-hidden="true">
          <span>跨境矿业文本采集与前端展示平台</span>
        </div>
      </div>
    </section>
  )
}
