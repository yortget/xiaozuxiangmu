export const motionEase = [0.22, 1, 0.36, 1]
export const motionEnter = 760
export const motionHover = 200
export const motionRoute = 420
export const orbitDuration = 520
export const canvasDpr = (limit = 1.5) => Math.min(window.devicePixelRatio || 1, limit)

export function easeMotion(progress) {
  const [x1, y1, x2, y2] = motionEase
  let low = 0
  let high = 1
  const sample = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3
  for (let i = 0; i < 12; i += 1) {
    const t = (low + high) / 2
    if (sample(t, x1, x2) < progress) low = t
    else high = t
  }
  return sample((low + high) / 2, y1, y2)
}
