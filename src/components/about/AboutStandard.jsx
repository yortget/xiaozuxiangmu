import { useState } from 'react'
import { useFirstEntrance } from '../RouteEntrance.jsx'
import { useFxEnabled } from '../Fx.jsx'
import Stepper, { Step } from '../reactbits/Stepper.jsx'
import { SceneFlip } from '../SceneMarks.jsx'
import ShinyText from '../reactbits/ShinyText.jsx'

const PIPELINE = [
  {
    title: '公开文本采集',
    text: '从国家与地方政策网站、矿业公司公开年报及国际规则组织采集资料，记录发布时间和原文出处。',
  },
  {
    title: '过滤清洗与归一',
    text: '剔除网页格式及无关文本，保留与合规判断有关的原文节选，整理文献摘要和来源字段。',
  },
  {
    title: '合规标注与评估',
    text: '依据跨境投资运营环节标注主题、关键词和风险，记录合规要点、风险成因与应对建议。',
  },
  {
    title: '结构化输出',
    text: '将归一化文献保存为同一份 JSON 语料，供文本检索、可视化统计、地区关联和 RAG 引用。',
  },
]

export default function AboutStandard() {
  const fx = useFxEnabled()
  const firstEntrance = useFirstEntrance()
  const [step, setStep] = useState(1)
  return (
    <section className="about-pipeline" data-entrance="board" aria-labelledby="pipeline-title">
      <header className="pipeline-heading">
        <h2 id="pipeline-title" data-entrance="title">数据采集与清洗标注标准</h2>
        <SceneFlip turned={step % 2 === 0} front={PIPELINE[step - 1].title} back={PIPELINE[step - 1].title} width={124} height={46} />
      </header>
      <Stepper
        step={step} onStepChange={setStep} onFinalStepCompleted={() => setStep(PIPELINE.length)}
        transition={fx ? 'slide' : 'none'} theme="light" width="100%" radius={14} accentColor="#745416"
        backButtonText="上一步" nextButtonText="下一步" completeButtonText="下一步"
        nextButtonProps={{ disabled: step >= PIPELINE.length }}
        className="defense-stepper" aria-label="数据管线"
      >
        {PIPELINE.map((item, index) => (
          <Step title={item.title} key={item.title}>
            <div className="pipeline-description">
              <h3>{fx && step === index + 1 ? (
                <ShinyText text={item.title} color="#674a1c" shineColor="#8e6d29" speed={0.76} trigger={firstEntrance ? "view" : "hover"} shineWidth={15} />
              ) : item.title}</h3>
              <p>{item.text}</p>
              {index === PIPELINE.length - 1 && <a href="#schema">查看字段字典 ↓</a>}
            </div>
          </Step>
        ))}
      </Stepper>
    </section>
  )
}
