import { useRef } from 'react'
import { useRevealClass } from '../hooks/useReveal.js'
import SubpageBgVideo from '../components/gonggongzujian/SubpageBgVideo.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import AboutHero from '../components/about/AboutHero.jsx'
import AboutStandard from '../components/about/AboutStandard.jsx'
import AboutDimensions from '../components/about/AboutDimensions.jsx'
import AboutStack from '../components/about/AboutStack.jsx'
import '../styles/about-page.css'

const BG_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260422_112520_ee819691-f2e8-4c54-bb77-3fb72c84eaa5.mp4'

export default function About() {
  const rootRef = useRef(null)

  useRevealClass(rootRef, '.about-page .about-motion', {
    threshold: 0.08,
    rootMargin: '100px 0px 100px 0px',
  })

  return (
    <main className="about-page" ref={rootRef}>
      <SubpageBgVideo src={BG_VIDEO} />
      <div className="about-shell">
        <AboutHero className="about-motion reveal-hero" />
        <AboutStandard className="about-motion reveal-standard" />
        <AboutDimensions className="about-motion reveal-dimensions" />
        <AboutStack className="about-motion reveal-stack" />
      </div>
      <LibraryFooter />
    </main>
  )
}
