import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { box } from '../parts/panel'
import { text, width } from '../text/text'
import { wrap } from '../text/wrap'
import { fill } from './fill'

export const MANUAL = /^manual\. /

export function about(g: Ctx, pick: { name: string; text: string }, x: number, wide: number, owned = false, needs = '') {
  const manual = MANUAL.test(pick.text), lines = fill(pick.name, pick.text).replace(MANUAL, '').split('. ').flatMap(s => wrap(s.charAt(0).toUpperCase() + s.slice(1), wide)), top = 254 + +manual * 12
  text(g, pick.name, x, 238, UI.gold)
  if (owned) text(g, '(Owned)', x + width(pick.name) + 4, 238, UI.accent)
  if (manual) text(g, 'Manual', x, 250, UI.ally)
  lines.forEach((line, i) => text(g, line, x, top + i * 11, UI.text))
  if (!needs) return
  const y = top + lines.length * 11 - 3
  box(g, x, y, width(needs) + 10, 18, UI.foe, UI.panel)
  text(g, needs, x + 5, y + 12, UI.foe)
}
