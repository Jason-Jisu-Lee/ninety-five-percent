import { num } from '../../core/math/num'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text, width } from './text'

export type Part = [string, string]

export const parts = (base: number, more: number, flat: number, unit = '', prize = 0): Part[] => ([['(' + num(base), UI.text], ['+' + num(more), UI.accent], ['+' + num(prize), UI.ally], ['+' + num(flat), UI.gold], [')' + unit, UI.text]] as Part[]).filter(p => p[0] !== '+0')

export function sum(g: Ctx, all: Part[], right: number, y: number) {
  const left = right - width(all.map(p => p[0]).join(''))
  let px = left
  for (const [t, c] of all) {
    text(g, t[0], px, y, UI.text)
    text(g, t.slice(1), px + width(t[0]) + 1, y, c)
    px += width(t) + 1
  }
  return left
}
