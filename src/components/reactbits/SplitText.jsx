/*
 * React Bits — Split Text
 * https://www.reactbits.dev/text-animations/split-text
 * Vendored source (JavaScript variant). Splits text into characters / words
 * for a staggered entrance animation. Requires gsap + @gsap/react.
 */
'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText as GSAPSplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, GSAPSplitText, useGSAP)

const DEFAULT_FROM = { opacity: 0, y: 40 }
const DEFAULT_TO = { opacity: 1, y: 0 }

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

const fontsAreLoaded = () =>
  typeof document !== 'undefined' && (!document.fonts || document.fonts.status === 'loaded')

const waveEase = (t) => 1 - Math.cos(t * Math.PI * 1.5) * Math.pow(1 - t, 1.2)

const getEffect = (effect, em) => {
  switch (effect) {
    case 'fade':
      return { from: { opacity: 0 }, to: { opacity: 1 }, ease: 'power2.inOut' }
    case 'blur':
      return {
        from: { opacity: 0, filter: `blur(${Math.round(em * 1.4) / 10}px)` },
        to: { opacity: 1, filter: 'blur(0px)' },
        ease: 'power2.out',
      }
    case 'flip': {
      const setup = { transformPerspective: em * 6, transformOrigin: '50% 100%' }
      return {
        from: { ...setup, opacity: 0, rotationX: -90 },
        to: { ...setup, opacity: 1, rotationX: 0 },
        ease: 'power3.out',
      }
    }
    case 'pop':
      return { from: { opacity: 0, scale: 0 }, to: { opacity: 1, scale: 1 }, ease: 'back.out(1.6)' }
    case 'skew':
      return {
        from: { transformOrigin: '50% 100%', opacity: 0, x: -em * 0.4, skewX: -24 },
        to: { transformOrigin: '50% 100%', opacity: 1, x: 0, skewX: 0 },
        ease: 'expo.out',
      }
    case 'wave':
      return { from: { opacity: 0, y: em * 0.45 }, to: { opacity: 1, y: 0 }, ease: waveEase }
    default:
      return { from: { ...DEFAULT_FROM }, to: { ...DEFAULT_TO }, ease: 'power3.out' }
  }
}

const SplitText = ({
  text,
  className = '',
  delay = 50,
  duration = 1.25,
  ease,
  splitType = 'chars',
  from,
  to,
  threshold = 0.1,
  rootMargin = '-100px',
  textAlign = 'center',
  tag = 'p',
  staggerFrom = 'start',
  mask = false,
  effect = 'rise',
  trigger = 'view',
  loop = false,
  loopDelay = 1.5,
  onLetterAnimationComplete,
}) => {
  const ref = useRef(null)
  const completedTextRef = useRef(null)
  const onCompleteRef = useRef(onLetterAnimationComplete)
  const [fontsLoaded, setFontsLoaded] = useState(fontsAreLoaded)
  const [ready, setReady] = useState(false)
  // 兜底：字体加载或 GSAP 异常时，标题也必须在 1.6s 内可见
  const [forceVisible, setForceVisible] = useState(false)

  useIsoLayoutEffect(() => {
    onCompleteRef.current = onLetterAnimationComplete
  })

  useEffect(() => {
    const timer = window.setTimeout(() => setForceVisible(true), 1600)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const el = ref.current
      if (!el) return
      const chars = el.querySelectorAll('.split-char')
      if (!chars.length) return
      // 若逐字动画始终没有推进（后台标签页 / 无 rAF 的环境），强制让文字可见
      const stalled = Array.from(chars).every(
        (node) => parseFloat(getComputedStyle(node).opacity || '1') < 0.05,
      )
      if (!stalled) return
      chars.forEach((node) => {
        node.style.opacity = '1'
        node.style.transform = 'none'
      })
    }, 2500)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (fontsLoaded) return undefined
    let active = true
    const reveal = () => {
      if (active) setFontsLoaded(true)
    }
    document.fonts?.ready.then(reveal)
    const timer = window.setTimeout(reveal, 900)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [fontsLoaded])

  useGSAP(
    () => {
      const el = ref.current
      if (!el || !text || !fontsLoaded) return
      el.getBoundingClientRect()
      if (!fontsAreLoaded()) {
        setFontsLoaded(false)
        return
      }

      const finish = () => {
        if (completedTextRef.current === text) return
        completedTextRef.current = text
        onCompleteRef.current?.()
      }

      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        setReady(true)
        finish()
        return
      }

      const startPct = (1 - threshold) * 100
      const marginMatch = /^(-?\d+(?:\.\d+)?)(px|em|rem|%)?$/.exec(rootMargin)
      const marginValue = marginMatch ? parseFloat(marginMatch[1]) : 0
      const marginUnit = marginMatch ? marginMatch[2] || 'px' : 'px'
      const sign =
        marginValue === 0
          ? ''
          : marginValue < 0
            ? `-=${Math.abs(marginValue)}${marginUnit}`
            : `+=${marginValue}${marginUnit}`
      const start = `top ${startPct}%${sign}`
      const unit = splitType.includes('chars')
        ? 'chars'
        : splitType.includes('words')
          ? 'words'
          : 'lines'

      const em = parseFloat(getComputedStyle(el).fontSize) || 16
      const custom = from !== undefined || to !== undefined
      const look = getEffect(effect, em)
      const fromVars = custom ? { ...(from || DEFAULT_FROM) } : look.from
      const toVars = custom ? { ...(to || DEFAULT_TO) } : look.to
      const easing = ease || (custom ? 'power3.out' : look.ease)
      const settle = custom ? 'willChange' : 'transform,filter,willChange'

      let pieces = []
      let order = gsap.utils.distribute({ each: delay / 1000, from: staggerFrom })
      let revealed = completedTextRef.current === text
      let intro = null
      let busy = null
      let queued = null

      const reveal = (initial, vars) => {
        const tl = gsap.timeline(vars)
        tl.fromTo(
          pieces,
          { ...fromVars, willChange: 'transform, opacity' },
          { ...toVars, duration, ease: easing, stagger: order, immediateRender: initial },
          0,
        )
        tl.set(pieces, { clearProps: settle })
        return tl
      }

      const conceal = () => {
        const tl = gsap.timeline()
        tl.fromTo(
          pieces,
          { ...toVars, willChange: 'transform, opacity' },
          { ...fromVars, duration: Math.max(0.35, duration * 0.55), ease: 'power2.in', stagger: order },
          0,
        )
        return tl
      }

      const queue = () => {
        queued?.kill()
        queued = loop ? gsap.delayedCall(loopDelay, cycle) : null
      }

      const cycle = () => {
        if (busy || !revealed || !pieces.length) return
        queued?.kill()
        queued = null
        busy = gsap
          .timeline({
            onComplete: () => {
              busy = null
              queue()
            },
          })
          .add(conceal(), 0)
          .add(reveal(false), Math.max(0.35, duration * 0.55))
      }

      const onClick = () => {
        if (trigger === 'click') cycle()
      }

      const splitInstance = new GSAPSplitText(el, {
        type: splitType,
        aria: "none",
        smartWrap: true,
        autoSplit: splitType === 'lines',
        mask: mask ? unit : undefined,
        linesClass: 'split-line',
        wordsClass: 'split-word',
        charsClass: 'split-char',
        reduceWhiteSpace: false,
        onSplit: (self) => {
          pieces = [self[unit], self.chars, self.words, self.lines].find((list) => list.length) || []
          order = gsap.utils.distribute({ each: delay / 1000, from: staggerFrom })
          if (busy && busy !== intro) {
            busy.kill()
            busy = null
          }
          if (revealed) return undefined
          intro = reveal(true, {
            scrollTrigger:
              trigger === 'load'
                ? undefined
                : { trigger: el, start, once: true, fastScrollEnd: true, anticipatePin: 0.4 },
            onComplete: () => {
              revealed = true
              intro = null
              busy = null
              finish()
              queue()
            },
          })
          busy = intro
          return intro
        },
      })
      setReady(true)
      if (revealed) queue()

      el.addEventListener('click', onClick)

      return () => {
        queued?.kill()
        busy?.kill()
        el.removeEventListener('click', onClick)
        ScrollTrigger.getAll().forEach((st) => {
          if (st.trigger === el) st.kill()
        })
        splitInstance.revert()
      }
    },
    {
      dependencies: [
        text,
        delay,
        duration,
        ease,
        splitType,
        JSON.stringify(from),
        JSON.stringify(to),
        threshold,
        rootMargin,
        staggerFrom,
        mask,
        effect,
        trigger,
        loop,
        loopDelay,
        fontsLoaded,
      ],
      scope: ref,
      revertOnUpdate: true,
    },
  )

  const Tag = tag || 'p'
  const clip = from !== undefined || to !== undefined || effect === 'rise' || effect === 'fade'

  return (
    <Tag
      key={text}
      ref={ref}
      className={`split-parent ${className}`}
      style={{
        textAlign,
        overflow: clip ? 'hidden' : 'visible',
        display: 'inline-block',
        whiteSpace: 'normal',
        wordWrap: 'break-word',
        cursor: trigger === 'click' ? 'pointer' : undefined,
        visibility: ready || forceVisible ? undefined : 'hidden',
      }}
    >
      {text}
    </Tag>
  )
}

export default SplitText
