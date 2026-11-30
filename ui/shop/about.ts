import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { demand } from '../parts/demand'
import { text, width } from '../text/text'
import { wrap } from '../text/wrap'
import { fill } from './fill'

export const MANUAL = /^manual\. /

export function about(g: Ctx, pick: { name: string; text: string }, x: number, wide: number, owned = false, needs = '') {
  const manual = MANUAL.test(pick.text), lines = fill(pick.name, pick.text).replace(MANUAL, '').split('. ').flatMap(s => wrap(s.charAt(0).toUpperCase() + s.slice(1), wide)), top = 194 + +manual * 12
  text(g, pick.name, x, 178, UI.gold)
  if (owned) text(g, '(Owned)', x + width(pick.name) + 4, 178, UI.accent)
  if (manual) text(g, 'Manual', x, 190, UI.ally)
  lines.forEach((line, i) => text(g, line, x, top + i * 11, UI.text))
  if (needs) demand(g, needs, x, top + lines.length * 11 - 3)
}
