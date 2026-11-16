import { useFxEnabled } from './Fx.jsx'
import SplitFlapText from './reactbits/SplitFlapText.jsx'

export default function RouteFallback() {
  const enabled = useFxEnabled()
  return (
    <div className="route-status" role="status">
      {enabled ? (
        <>
          <span className="sr-only">正在载入页面</span>
          <div aria-hidden="true">
            <SplitFlapText text="正在载入" charset="正在载入" loop={false} padTo={4} gap={3} fontSize={18} tileRadius={4} tileColor="#ead8c4" textColor="#533419" flipDuration={0.15} flipsPerChar={1} />
          </div>
        </>
      ) : '正在载入页面'}
    </div>
  )
}
