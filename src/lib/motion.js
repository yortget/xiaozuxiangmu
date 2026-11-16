
export const motionEase = [0.22, 1, 0.36, 1]
export const motionEnter = 760
export const motionHover = 180
export const motionRoute = 240

// GSAP accepts an easing function, Motion accepts the control points and CSS uses the equivalent tuple.
export function easeMotion(progress) {
  const [x1, y1, x2, y2] = motionEase
  let start = 0
  let end = 1
  let t = progress
  const sample = (v1, v2) => 3 * (1 - t) ** 2 * t * v1 + 3 * (1 - t) * t ** 2 * v2 + t ** 3
  for (let i = 0; i < 12; i += 1) {
    if (sample(x1, x2) < progress) start = t
    else end = t
    t = (start + end) / 2
  }
  return sample(y1, y2)
}
