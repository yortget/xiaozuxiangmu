import '../../styles/about-standard.css'

const PIPELINE = [
  {
    step: '01',
    title: '公开文本采集 (Sourcing)',
    text: '主要从三大信源渠道进行公开文本采集：一是国家级与地方级政策网（如海南自贸港官网）；二是大型跨国矿业公司（如紫金矿业）的可持续发展/ESG年报；三是国际规则制定组织（如OECD负责任供应链指南）。',
  },
  {
    step: '02',
    title: '过滤清洗与归一 (Cleaning)',
    text: '过滤剔除冗余的网页格式及无关文本，截取核心关键段落作为“原文节选 (`excerpt`)”，并重新编写百字以内的简短摘要 (`summary`)，建立标准化的 JSON 纯文本结构，确保核心法规的引用准确性。',
  },
  {
    step: '03',
    title: '合规标注与评估 (Annotation)',
    text: '根据紫金矿业的跨境投资运营特点，由模拟合规专家团队对文本添加业务阶段与合规主题类别。同时，针对文献的条款要求，给出定性的“合规要点”，并从企业视角撰写风险成因与行动应对建议。',
  },
]

export default function AboutStandard({ className = '' }) {
  return (
    <section className={`about-standard ${className}`.trim()}>
      <div className="section-title-area">
        <h2>数据采集与清洗标注标准</h2>
        <p>为确保数据的高可信度与合规分析深度，平台设计了标准化的三步数据处理管线：</p>
      </div>

      <div className="pipeline-grid">
        {PIPELINE.map((item) => (
          <div className="pipeline-card" key={item.step}>
            <div className="step-num">{item.step}</div>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
