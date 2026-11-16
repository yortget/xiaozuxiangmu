import ShinyText from '../reactbits/ShinyText.jsx'
import '../../styles/about-hero.css'

export default function AboutHero({ className = '' }) {
  return (
    <header className={`about-hero ${className}`.trim()}>
      <div className="hero-content">
        <ShinyText
          className="subtitle"
          text="PROJECT OVERVIEW"
          color="#8b6914"
          shineColor="#e9cd8a"
          speed={2.4}
          delay={0.8}
          angle={100}
          shineWidth={20}
          trigger="view"
        />
        <h1>关于本平台与学术背景</h1>
        <p className="description">
          随着海南自由贸易港建设的深入，三亚已成为承接跨国矿业公司国际运营总部的重要基地。本平台是以
          <strong>“三亚紫金矿业跨境业务”</strong>
          为核心模拟背景搭建的合规文本分析与采集展示系统。
        </p>
        <p className="sub-description">
          作为一个数据驱动的学术模拟项目，平台旨在探索如何将零散的政策法规、行业新闻、企业公告进行结构化清洗与合规标注，最终实现透明、高效的跨境运营合规看板。
        </p>
      </div>
    </header>
  )
}
