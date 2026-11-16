import { Fx, useFxEnabled } from '../Fx.jsx'
import { useFirstEntrance } from '../RouteEntrance.jsx'
import ScrollStack, { ScrollStackItem } from '../reactbits/ScrollStack.jsx'
import LoopStrip from '../LoopStrip.jsx'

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
    desc: '使用免费 JS-CSS 变体实现分行入场、滚动计数、视口与交互反馈。',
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


const techLabels = TECH.map(item => item.name)

export default function AboutStack() {
  const foregroundMotion = useFxEnabled()
  const firstEntrance = useFirstEntrance()
  return (
    <section className='about-stack-section' aria-labelledby='about-stack-title'>
      <header className='about-stack-header' data-entrance='title'><h2 id='about-stack-title'>技术选型与数据字典</h2><p>同一份结构化 JSON 支撑文本库、关键词、图表、地图和问答引用。</p></header>
      <div className='about-tech surface' data-entrance='board'>
        <div className='tech-sweep scene-art' aria-hidden='true'><i /><i /></div>
        <h3>技术框架选型</h3>
        <LoopStrip label='技术栈' items={techLabels} />
        <Fx desktopOnly className='tech-stack'>
          {({ eligible }) => (
            <ScrollStack enabled={eligible && foregroundMotion && firstEntrance} useWindowScroll smoothScroll={false} snap={false} itemDistance={12} itemStackDistance={11} stackPosition='28%' baseScale={.96} itemScale={.01} holdDistance={55} dimAmount={.08}>
              {TECH.map(item => <ScrollStackItem key={item.name}><strong>{item.name}</strong><p>{item.desc}</p></ScrollStackItem>)}
            </ScrollStack>
          )}
        </Fx>
      </div>
      <section className='schema-card surface motion-heavy' data-entrance='unroll' id='schema' aria-labelledby='schema-title'>
        <h3 id='schema-title'>合规文献 JSON 字段词典</h3>
        <dl className='schema-list'>
          {DICTIONARY.map(field => <div key={field.key}><dt><code>{field.key}</code><small>{field.type}</small></dt><dd>{field.desc}</dd></div>)}
        </dl>
      </section>
    </section>
  )
}
