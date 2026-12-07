
import AnimatedList from '../reactbits/AnimatedList.jsx'
import GlareHover from '../reactbits/GlareHover.jsx'
import { useFxEnabled, useFxSettings } from '../Fx.jsx'
import LibraryCard from './LibraryCard.jsx'
import '../../styles/document-list.css'

export default function DocumentList({
  docs,
  expandedId,
  onToggleDetail,
  glare = false,
  isFavorite,
  onToggleFavorite,
}) {
  const enabled = useFxEnabled()
  const { desktop } = useFxSettings()
  return (
    <AnimatedList
      embedded enabled={enabled} theme="light" animation="fade" animateOnce
      items={docs} frame={false} width="100%" maxHeight="none" gap={12}
      showGradients={false} enableArrowNavigation={false} selectOnHover={false}
      className="document-stream"
      renderItem={doc => {
        const card = (
          <LibraryCard
            doc={doc}
            expanded={doc.id === expandedId}
            onToggleDetail={onToggleDetail}
            favorited={Boolean(isFavorite?.(doc.id))}
            onToggleFavorite={onToggleFavorite}
          />
        )
        return glare ? (
          <GlareHover enabled={enabled && desktop} width="100%" borderRadius="14px" glareColor="#cfab59" glareOpacity={0.16} rimGlint={false} blendMode="multiply" mode="hover">
            {card}
          </GlareHover>
        ) : card
      }}
    />
  )
}
