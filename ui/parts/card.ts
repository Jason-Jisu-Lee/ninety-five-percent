import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { details, type Details } from './details'
import { icon } from './icons'
import { box } from './panel'

export function card<T>(make: (item: T) => Details) {
  let item: T | undefined, hot = false, X = 0, top = 0, tall = 0, wide = 0, mx = -1, my = -1
  const onX = (x: number, y: number) => x >= X + wide - 19 && x < X + wide - 8 && y >= top + 6 && y < top + 17
  return {
    shown: () => item !== undefined,
    open: (v: T) => void (item = v),
    close: () => void (item = undefined),
    hover: (x: number, y: number) => ([mx, my] = [x, y], hot = onX(x, y)),
    click(x: number, y: number) {
      if (onX(x, y) || x < X || x >= X + wide || y < top || y >= top + tall) item = undefined
    },
    key(k: string) {
      if (k === 'Escape' || k === 'Enter' || k === ' ') item = undefined
      return true
    },
    draw(g: Ctx) {
      if (item === undefined) return
      ;[X, top, tall, wide] = details(g, make(item), (t, w) => [W - w >> 1, H - t >> 1], mx, my)
      box(g, X + wide - 19, top + 6, 11, 11, hot ? UI.accent : UI.border, UI.panel)
      icon(g, 'x', X + wide - 16, top + 9, UI.text)
    },
  }
}
