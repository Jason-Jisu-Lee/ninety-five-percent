import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text, width } from './text'
import { tiny, tinyWidth } from './tiny'

export function pair(g: Ctx, total: string, math: string, x: number, y: number) {
  const sum = `(${math})`, left = Math.round(x - (width(total) + 2 + tinyWidth(sum)) / 2)
  text(g, total, left, y, UI.text, undefined, UI.panel)
  tiny(g, sum, left + width(total) + 2, y - 5, UI.gold)
}
