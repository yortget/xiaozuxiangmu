import { useEffect } from 'react'

const REDUCE_QUERY = '(prefers-reduced-motion: reduce)'

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia(REDUCE_QUERY).matches
}

/**
 * 把 Vue 版本里「查询 DOM → 打标记 → IntersectionObserver 切换 class」的
 * 渐显逻辑抽成一个 React Hook。
 *
 * groups: [{ selector, variant, step }]
 *   - variant 会作为额外 class 追加（对应原来的 motion-reveal-left / -right / -card）
 *   - step 用于给同组元素生成 --reveal-delay 的递增量（毫秒）
 *
 * 注意：这里必须保持幂等 —— StrictMode 下 effect 会执行两次（挂载→清理→再挂载），
 * 所以不能靠 DOM 上的标记跳过元素，否则第二次执行时没有任何元素被重新观察，
 * 首屏以下的内容就会永远停留在 opacity: 0。
 */
export function useReveal(rootRef, groups, deps = []) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const reduce = prefersReducedMotion()
    const canObserve = 'IntersectionObserver' in window

    const observer =
      reduce || !canObserve
        ? null
        : new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                entry.target.classList.toggle('is-visible', entry.isIntersecting)
              })
            },
            { threshold: 0.08, rootMargin: '120px 0px 120px 0px' },
          )

    groups.forEach(({ selector, variant = 'motion-reveal-soft', step = 0 }) => {
      root.querySelectorAll(selector).forEach((element, index) => {
        if (!(element instanceof HTMLElement)) return
        element.classList.add('motion-reveal', variant)
        element.style.setProperty('--reveal-delay', `${Math.min(index * step, 520)}ms`)

        if (!observer) {
          element.classList.add('is-visible')
        } else {
          observer.observe(element)
        }
      })
    })

    return () => observer?.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/**
 * 单组渐显（.xxx-motion → .is-visible），对应各子页面原来的 setup*Motion。
 */
export function useRevealClass(
  rootRef,
  selector,
  { threshold = 0.08, rootMargin = '100px 0px 100px 0px', once = true, deps = [] } = {},
) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const targets = root.querySelectorAll(selector)
    if (!targets.length) return undefined

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      targets.forEach((element) => element.classList.add('is-visible'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            if (!once) entry.target.classList.remove('is-visible')
            return
          }
          entry.target.classList.add('is-visible')
          if (once) observer.unobserve(entry.target)
        })
      },
      { threshold, rootMargin },
    )

    targets.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export { prefersReducedMotion }
