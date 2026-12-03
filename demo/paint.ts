import { FOREST as C } from '../data/look/palette'
import type { Dot } from '../world/creatures/strokes'

export type Make = (dot: Dot, f: number, t: number, k?: number) => void
export type Pose = [f: number, blur: boolean][]
type Look = { shadow?: boolean; white?: boolean; k?: number }

export function bug(g: CanvasRenderingContext2D, make: Make, x: number, y: number, h: number, ang: number, pose: Pose, t: number, { shadow = false, white = false, k = 0 }: Look = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), x0 = x + (shadow ? h * .45 : 0), y0 = y - (shadow ? 0 : h * .7)
  for (const [f, blur] of pose) make((a, w, col, thin = false) => {
    const px = Math.round(x0 + c * a - s * w), py = Math.round(y0 + s * a + c * w)
    if ((shadow || blur) && thin && px + py & 1) return
    g.fillStyle = shadow ? C.deep : white ? C.white : col
    g.fillRect(px, py, 1, 1)
  }, f, t, k)
}

export function canvas(into: Element, w: number, h: number, zoom: number) {
  const c = into.appendChild(document.createElement('canvas'))
  Object.assign(c, { width: w, height: h })
  Object.assign(c.style, { width: w * zoom + 'px', height: h * zoom + 'px' })
  const g = c.getContext('2d')!
  g.imageSmoothingEnabled = false
  return g
}

const tints = new Map<HTMLCanvasElement, Record<string, HTMLCanvasElement>>()

export function tint(img: HTMLCanvasElement, col: string) {
  const all = tints.get(img) ?? tints.set(img, {}).get(img)!
  if (all[col]) return all[col]
  const c = document.createElement('canvas')
  Object.assign(c, { width: img.width, height: img.height })
  const g = c.getContext('2d')!
  g.drawImage(img, 0, 0)
  g.globalCompositeOperation = 'source-atop'
  g.fillStyle = col
  g.fillRect(0, 0, c.width, c.height)
  return all[col] = c
}
