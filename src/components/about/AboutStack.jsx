import '../../styles/about-stack.css'

const TECH = [
  {
    name: 'React 19',
    desc: '函数组件 + Hooks 编写响应式状态与组件联动逻辑，副作用统一收敛在 hooks 中。',
  },
  {
    name: 'React Router 7',
    desc: '支撑 `/`、`/library`、`/keywords`、`/analysis`、`/map`、`/ask`、`/about` 等单页面路由分发。',
  },
  {
    name: 'Vite 7',
    desc: '新一代超快前端构建工具，提供极速的开发编译与热更新。',
  },
  {
    name: 'React Bits 动效组件',
    desc: 'SplitText / CountUp / ShinyText / SpotlightCard / ClickSpark 等开源 React 组件，驱动逐字入场、数字滚动与光标聚光。',
  },
  {
    name: 'ECharts 6 + Intersection Observer',
    desc: '图表渲染与浏览器原生滚屏检测 API，触发高性能的平滑淡入渐显动画。',
  },
]

const DICTIONARY = [
  { key: 'id', type: 'Number', desc: '全局唯一样例记录唯一标识。' },
  { key: 'title', type: 'String', desc: '合规文献、新闻公告或法案政策标题。' },
  {
    key: 'sourceType',
    type: 'String',
    desc: '信源类型，如政策文件、法律法规、行业新闻、企业报告、国际规则。',
  },
  {
    key: 'region / country',
    type: 'String',
    desc: '文献涉及地域（如海南自贸港、欧盟）和国家（中国、多国等）。',
  },
  {
    key: 'businessStage',
    type: 'String',
    desc: '标记此文献所针对的跨境矿业运营业务阶段（总部布局、跨境结算等）。',
  },
  { key: 'category', type: 'String', desc: '政策合规主题二级类别（税收政策、关税贸易、数据跨境等）。' },
  { key: 'riskLevel', type: 'String', desc: '风险等级分类，定性为高风险、中风险、低风险。' },
  {
    key: 'keywords',
    type: 'Array[String]',
    desc: '从文本中清洗提取出的特征高频词，作为词云图与统计看板的数据来源。',
  },
  { key: 'summary / excerpt', type: 'String', desc: '重写的百字核心摘要与原文法条精选摘录。' },
  { key: 'analysis', type: 'String', desc: '针对紫金矿业业务场景撰写的结合性合规点评。' },
  {
    key: 'analysisResult',
    type: 'Object',
    desc: '包含 mainTopic（主题）、compliancePoints（要点）、riskReason（成因）、suggestion（应对建议）等深层标注明细。',
  },
]

export default function AboutStack({ className = '' }) {
  return (
    <section className={`about-stack ${className}`.trim()}>
      <div className="section-title-area">
        <h2>技术选型与数据字典</h2>
        <p>本平台前端采用模块化的 React 架构，数据采用自维护的结构化 JSON 规范，完全支持无后端的静态部署与交互。</p>
      </div>

      <div className="stack-grid">
        {/* 技术选型卡 */}
        <div className="card stack-card">
          <h3>技术框架选型</h3>
          <div className="tech-list">
            {TECH.map((item) => (
              <div className="tech-item" key={item.name}>
                <strong>{item.name}</strong>
                <span>{item.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 数据字典卡 */}
        <div className="card dict-card">
          <h3>合规文献 JSON 字段词典</h3>
          <div className="table-wrapper">
            <table className="dict-table">
              <thead>
                <tr>
                  <th>属性字段 (Key)</th>
                  <th>类型 (Type)</th>
                  <th>描述及作用 (Description)</th>
                </tr>
              </thead>
              <tbody>
                {DICTIONARY.map((field) => (
                  <tr key={field.key}>
                    <td>
                      <code className="code-field">{field.key}</code>
                    </td>
                    <td>
                      <span className="type-badge">{field.type}</span>
                    </td>
                    <td>{field.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
