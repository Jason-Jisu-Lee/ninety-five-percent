import { FOREST as C } from '../data/look/palette'
import type { Dot } from '../world/creatures/strokes'

export type Make = (dot: Dot, f: number, t: number, k?: number, g?: number, side?: number) => void
export type Pose = [f: number, blur: boolean][]
type Look = { shadow?: boolean; white?: boolean; k?: number; g?: number; side?: number; tuck?: [at: number, by: number]; raise?: [from: number, by: number] }

export function bug(gx: CanvasRenderingContext2D, make: Make, x: number, y: number, h: number, ang: number, pose: Pose, t: number, { shadow = false, white = false, k = 0, g = 0, side = 0, tuck, raise }: Look = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), x0 = x + (shadow ? h * .45 : 0), y0 = y - (shadow ? 0 : h * .7)
  for (const [f] of pose) make((a, w, col, thin = false) => {
    const up = raise && !shadow && a > raise[0] ? raise[1] * Math.min(1, (a - raise[0]) / 5) : 0
    if (tuck && a < tuck[0]) [a, w] = [tuck[0] + (a - tuck[0]) * tuck[1], w * (.7 + .3 * Math.min(1, Math.abs(tuck[1])))]
    const px = Math.round(x0 + c * a - s * w), py = Math.round(y0 + s * a + c * w - up)
    if (shadow && thin && px + py & 1) return
    gx.fillStyle = shadow ? C.deep : white ? C.white : col
    gx.fillRect(px, py, 1, 1)
  }, f, t, k, g, side)
}

export function canvas(into: Element, w: number, h: number, zoom: number) {
  const c = into.appendChild(document.createElement('canvas'))
  Object.assign(c, { width: w, height: h })
  Object.assign(c.style, { width: w * zoom + 'px', height: h * zoom + 'px' })
  const g = c.getContext('2d')!
  g.imageSmoothingEnabled = false
  return g
}
