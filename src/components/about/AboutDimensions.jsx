import { useState } from 'react'
import { ScenePixel } from '../SceneMarks.jsx'
import '../../styles/about-dimensions.css'

const TABS = [
  {
    key: 'risk',
    entrance: 'fan',
    title: '风险等级划分 (Risk Levels)',
    icon: '险',
    label: '风险等级',
    desc: '基于政策约束力、行政处罚严重程度及跨国声誉受损度，划分三个定性评级：',
    tags: [
      {
        name: '高风险',
        className: 'tag-risk-high',
        desc: '涉及国际贸易制裁、冲突矿产尽调、跨国环境环保侵权等，一旦违规可能导致海外矿山项目直接停运或面临巨额诉讼。',
      },
      {
        name: '中风险',
        className: 'tag-risk-medium',
        desc: '涉及数据跨境出境安全评估、大额本外币外汇申报、海关保税加工增值账册核销等，违规会引发合规审核不通过与暂停运营。',
      },
      {
        name: '低风险',
        className: 'tag-risk-low',
        desc: '主要为支持鼓励性或总纲类规定，如自贸港 15% 企业所得税减免，只需满足常规性实质性运营认定即可享受优惠。',
      },
    ],
  },
  {
    key: 'stage',
    entrance: 'drop',
    title: '跨境业务环节 (Business Stages)',
    icon: '序',
    label: '业务环节',
    desc: '对应矿业集团在海外扩张及海南三亚总部运营的八个核心阶段节点：',
    tags: [
      { name: '总部布局 / 投资设立', desc: '解释三亚国际运营平台的定位、注册登记及实质性运营要素。' },
      { name: '跨境结算 / 海外采购', desc: '涉及跨境本外币资金池运营、冲突矿产负责任供应链的合规尽调。' },
      {
        name: '供应链物流 / 海外贸易',
        desc: '如含进口有料件的关税免税申报、欧盟碳关税（CBAM）碳足迹填报。',
      },
      {
        name: '海外运营 / 数据合规',
        desc: '涵盖跨国生产运营的环境整治，以及企业内部敏感地理、地质数据出境自评。',
      },
    ],
  },
  {
    key: 'category',
    entrance: 'slide',
    title: '合规分类主题 (Compliance Categories)',
    icon: '类',
    label: '合规主题',
    desc: '针对文献涉及的内容范围，划分了七个具体的合规政策学科类别：',
    tags: [
      { name: '自贸港政策 / 税收政策', desc: '零关税、15%所得税等政策背景。' },
      { name: '关税与贸易 / 外汇与资金', desc: '进出口报关管理与一体化资金池结算。' },
      { name: '数据跨境 / 供应链尽调', desc: '重要业务数据出境以及供应商背景审查。' },
      { name: '环保与碳排放 / 环保合规', desc: '双碳政策、海外矿区社区关系维护及环境责任。' },
    ],
  },
]

export default function AboutDimensions({ className = '' }) {
  const [focus, setFocus] = useState({ key: 'risk', stamp: false })
  return (
    <section className={`about-dimensions ${className}`.trim()}>
      <div className="section-title-area" data-entrance="title">
        <h2>合规标注分类评估体系</h2>
        <p>为实现多视角的数据检索与深入剖析，平台对每条合规文献打上了三个维度的核心标签：</p>
      </div>

      <div className="dimension-controls" data-entrance="drop" role="group" aria-label="聚焦标注维度">
        {TABS.map(tab => (
          <button className="button" type="button" key={tab.key} data-entrance="small" aria-pressed={focus.key === tab.key}
            onClick={() => setFocus(current => current.key === tab.key ? current : { key: tab.key, stamp: !current.stamp })}>
            {tab.label}
          </button>
        ))}
        <ScenePixel active={focus.stamp} />
      </div>
      <div className="dimension-tabs">
        {TABS.map((tab) => (
          <div data-entrance={tab.entrance} className={'tab-card' + (focus.key === tab.key ? ' is-dimension-active' : '')} key={tab.key}>
            <div className="tab-card-header">
              <span className="dimension-icon" aria-hidden="true">{tab.icon}</span>
              <h3>{tab.title}</h3>
            </div>
            <p className="tab-description">{tab.desc}</p>

            <ul className="tag-list">
              {tab.tags.map((tag) => (
                <li key={tag.name}>
                  <span className={`tag-label ${tag.className || ''}`.trim()}>{tag.name}</span>
                  <span className="tag-desc">{tag.desc}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
