import { Fx } from '../Fx.jsx'
import VariableProximity from '../reactbits/VariableProximity.jsx'

const weights = [0, 1, 1.15, 1.26, 1.39, 1.5]

export default function KeywordCloud({ keywords, activeKeyword, onSelectKeyword }) {
  const sorted = [...keywords].sort((a, b) => b.count - a.count)

  return (
    <section className="word-cloud surface" data-entrance="board" aria-labelledby="word-cloud-title">
      <div className="word-wall-decor scene-art" aria-hidden="true"><i /><i /></div>
      <h2 id="word-cloud-title" data-entrance="title">特征词云图</h2>
      <p>字号表示出现频次。选择词语查看关联文献与风险。</p>
      <Fx desktopOnly className="word-cloud-viewport" data-entrance="rise">
        {({ active }) => (
          <VariableProximity enabled={active}>
            <div className="word-cloud-tags">
              {sorted.map(word => (
                <button key={word.name} type="button" aria-pressed={activeKeyword === word.name}
                  className="word-cloud-tag" onClick={() => onSelectKeyword(word.name)}
                  style={{ '--word-size': weights[Math.min(word.count, weights.length - 1)] + 'em' }}>
                  <span data-proximity-word>{word.name}</span><small>{word.count}<span className="sr-only"> 次</span></small>
                </button>
              ))}
            </div>
          </VariableProximity>
        )}
      </Fx>
    </section>
  )
}
