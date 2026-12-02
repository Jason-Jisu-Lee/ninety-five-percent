import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text, width } from './text'

export function pair(g: Ctx, a: string, b: string, x: number, y: number) {
  const left = Math.round(x - width(a + b) / 2)
  text(g, a, left, y, UI.text, undefined, UI.panel)
  text(g, b, left + width(a) + 1, y, UI.gold, undefined, UI.panel)
}
