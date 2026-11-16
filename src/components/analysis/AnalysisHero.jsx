
import { Fx } from '../Fx.jsx'
import { useFirstEntrance } from '../RouteEntrance.jsx'
import Counter from '../reactbits/Counter.jsx'

export default function AnalysisHero({ totalDocs, highMediumRatio, totalCategories }) {
  const firstEntrance = useFirstEntrance()
  const metrics = [
    { name: '收录文献', value: totalDocs, suffix: '篇' },
    { name: '中高风险占比', value: highMediumRatio, suffix: '%' },
    { name: '合规主题', value: totalCategories, suffix: '类' },
  ]
  return (
    <>
      <header className="page-heading">
        <p className="page-overline" data-entrance="small">合规文献统计</p>
        <h1 data-entrance="title">合规数据可视化驾驶舱</h1>
        <p data-entrance="rise">对照文献主题、业务环节和地区风险，以公开语料了解分布和关联。</p>
      </header>
      <Fx className="analysis-metrics surface" data-entrance="unroll">
        {({ active }) => (
          <dl>
            {metrics.map(({ name, value, suffix }) => (
              <div key={name} data-entrance="drop">
                <dt>{name}</dt>
                <dd>
                  {active && firstEntrance ? (
                    <Counter value={value} fontSize="inherit" duration={0.76} bounce={0} stagger={0.035} motionBlur={false} fontWeight={650} />
                  ) : value}
                  <small>{suffix}</small>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </Fx>
    </>
  )
}
