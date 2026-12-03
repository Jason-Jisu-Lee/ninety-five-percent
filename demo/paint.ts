import { FOREST as C } from '../data/look/palette'
import type { Dot } from '../world/creatures/strokes'

export type Make = (dot: Dot, f: number, t: number, k?: number, g?: number) => void
export type Pose = [f: number, blur: boolean][]
type Look = { shadow?: boolean; white?: boolean; k?: number; g?: number; bend?: [at: number, ang: number] }

export function bug(gx: CanvasRenderingContext2D, make: Make, x: number, y: number, h: number, ang: number, pose: Pose, t: number, { shadow = false, white = false, k = 0, g = 0, bend }: Look = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), x0 = x + (shadow ? h * .45 : 0), y0 = y - (shadow ? 0 : h * .7)
  const bc = bend ? Math.cos(bend[1]) : 1, bs = bend ? Math.sin(bend[1]) : 0
  for (const [f] of pose) make((a, w, col, thin = false) => {
    if (bend && a < bend[0]) [a, w] = [bend[0] + (a - bend[0]) * bc - w * bs, (a - bend[0]) * bs + w * bc]
    const px = Math.round(x0 + c * a - s * w), py = Math.round(y0 + s * a + c * w)
    if (shadow && thin && px + py & 1) return
    gx.fillStyle = shadow ? C.deep : white ? C.white : col
    gx.fillRect(px, py, 1, 1)
  }, f, t, k, g)
}

export function canvas(into: Element, w: number, h: number, zoom: number) {
  const c = into.appendChild(document.createElement('canvas'))
  Object.assign(c, { width: w, height: h })
  Object.assign(c.style, { width: w * zoom + 'px', height: h * zoom + 'px' })
  const g = c.getContext('2d')!
  g.imageSmoothingEnabled = false
  return g
}
