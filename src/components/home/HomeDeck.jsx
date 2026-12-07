import { lazy, Suspense, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCorpus } from '../../state/CorpusContext.jsx'
import { Fx } from '../Fx.jsx'

const Stack = lazy(() => import('../reactbits/Stack.jsx'))
const types = ['政策文件', '国际规则', '企业报告']

function SampleCard({ doc }) {
  return (
    <div className="sample-deck-card" aria-hidden="true">
      <span>{doc.sourceType}</span>
      <strong>{doc.title}</strong>
      <time dateTime={doc.publishDate}>{doc.publishDate}</time>
    </div>
  )
}

export default function HomeDeck() {
  const { docs } = useCorpus()
  const [sampleIndex, setSampleIndex] = useState(0)
  const [stackStart, setStackStart] = useState(0)
  const samples = useMemo(
    () => types.map(type => docs.find(doc => doc.sourceType === type)).filter(Boolean),
    [docs],
  )
  const order = useMemo(() => samples.map((_, i) => (i + stackStart) % samples.length), [samples, stackStart])
  const cards = useMemo(() => order.map(index => <SampleCard key={samples[index].id} doc={samples[index]} />), [order, samples])
  if (!samples.length) return null
  const doc = samples[sampleIndex % samples.length] || samples[0]
  const poster = <SampleCard doc={doc} />
  return (
    <div className="reading-layout" data-entrance="unroll">
      <div className="sample-deck-text" data-entrance="slide">
        <div className="sample-selector" role="group" aria-label="切换文献样本">
          {samples.map((sample, index) => (
            <button className="button" type="button" key={sample.id} aria-pressed={index === sampleIndex} onClick={() => {
              setSampleIndex(index)
              setStackStart(index)
            }}>{sample.sourceType}</button>
          ))}
        </div>
        <p className="reading-source">{doc.sourceType} <span>·</span> {doc.region}</p>
        <h3>{doc.title}</h3>
        <p>{doc.summary}</p>
        <Link className="button" to={'/library?search=' + encodeURIComponent(doc.title)}>打开当前文献 <span aria-hidden="true">↗</span></Link>
      </div>
      <Fx desktopOnly className="sample-deck-view" data-entrance="swing">
        {({ active }) => (
          <>
            <div className="sample-deck-ornament scene-art" aria-hidden="true">
              <div className="sample-deck-sweep" key={doc.id} />
            </div>
            {active ? (
              <Suspense fallback={poster}>
                <Stack key={stackStart} className="sample-stack" cards={cards} visible={3} spread={0.95} depth={0.9}
                  tilt={32} shadow={false} sendToBackOnClick onChange={index => setSampleIndex(order[index])} autoplay={false} />
              </Suspense>
            ) : poster}
          </>
        )}
      </Fx>
    </div>
  )
}
