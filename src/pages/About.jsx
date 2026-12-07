import LibraryFooter from '../components/library/LibraryFooter.jsx'
import AboutStandard from '../components/about/AboutStandard.jsx'
import AboutDimensions from '../components/about/AboutDimensions.jsx'
import AboutBackend from '../components/about/AboutBackend.jsx'
import AboutStack from '../components/about/AboutStack.jsx'
import '../styles/defense-about.css'

export default function About() {
  return (
    <>
      <div className="page-container page-flow defense-about">
        <header className="page-heading about-opening stage-dark" data-entrance="board">
          <p className="page-overline" data-entrance="small">课程研究项目</p>
          <h1 data-entrance="title">关于本平台与学术背景</h1>
          <p data-entrance="rise">以三亚紫金矿业跨境业务为模拟场景，将公开政策、行业新闻与企业公告整理为可检索、分析和查证的合规文本语料。</p>
        </header>
        <AboutStandard />
        <AboutDimensions />
        <AboutBackend />
        <AboutStack />
      </div>
      <LibraryFooter />
    </>
  )
}
