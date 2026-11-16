import { useMemo, useRef } from 'react'
import { rawDocs } from '../lib/docs.js'
import { useReveal } from '../hooks/useReveal.js'
import HeroCrystals from '../components/home/HeroCrystals.jsx'
import HeroCenter from '../components/home/HeroCenter.jsx'
import HomeStatsSection from '../components/home/HomeStatsSection.jsx'
import HomeVisualSection from '../components/home/HomeVisualSection.jsx'
import HomeCtaSection from '../components/home/HomeCtaSection.jsx'
import HomeFooter from '../components/home/HomeFooter.jsx'
import '../styles/home-page.css'

const revealGroups = [
  {
    selector: '.hero-title-group h1, .hero-title-group p, .hero-actions',
    variant: 'motion-reveal-soft',
    step: 120,
  },
  {
    selector: '.stats-section .section-heading, .stats-section .stat-card',
    variant: 'motion-reveal-card',
    step: 90,
  },
  {
    selector:
      '.visual-section .section-label, .visual-section h2, .visual-section .visual-copy > p, .visual-section .feature-item, .visual-section .action-btn-group',
    variant: 'motion-reveal-left',
    step: 85,
  },
  {
    selector: '.visual-section .visual-frame',
    variant: 'motion-reveal-right',
    step: 0,
  },
  {
    selector: '.cta-section .cta-panel',
    variant: 'motion-reveal-soft',
    step: 90,
  },
]

export default function Home() {
  const rootRef = useRef(null)
  useReveal(rootRef, revealGroups)

  const metrics = useMemo(() => {
    const sourceTypes = new Set(rawDocs.map((item) => item.sourceType))
    const keywords = new Set(rawDocs.flatMap((item) => item.keywords))

    return {
      total: rawDocs.length,
      sourceTypes: sourceTypes.size,
      policies: rawDocs.filter(
        (item) => item.sourceType.includes('政策') || item.sourceType === '法律法规',
      ).length,
      news: rawDocs.filter((item) => item.sourceType.includes('新闻')).length,
      company: rawDocs.filter((item) => ['企业报告', '企业新闻'].includes(item.sourceType)).length,
      keywords: keywords.size,
      highRisk: rawDocs.filter((item) => item.riskLevel === '高').length,
    }
  }, [])

  return (
    <div ref={rootRef}>
      <main>
        <section className="home-page">
          <HeroCrystals />
          <HeroCenter />
        </section>

        <HomeStatsSection id="library" metrics={metrics} />
        <HomeVisualSection id="analysis" />
        <HomeCtaSection />
        <HomeFooter id="about" />
      </main>
    </div>
  )
}
