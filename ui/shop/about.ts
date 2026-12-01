import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { demand } from '../parts/demand'
import { KEY, keyAt, keyed } from '../text/keyed'
import { text, width } from '../text/text'
import { wrap } from '../text/wrap'
import { fill } from './fill'

type Item = { name: string; text: string }

export const MANUAL = /^manual\. /
const rows = (it: Item, wide: number) => fill(it.name, it.text).replace(MANUAL, '').split('. ').flatMap(s => wrap(s.charAt(0).toUpperCase() + s.slice(1), wide))
const from = (it: Item) => 194 + +MANUAL.test(it.text) * 12

export function word(it: Item | undefined, x: number, wide: number) {
  const lines = it ? rows(it, wide) : [], i = lines.findIndex(l => keyAt(l) >= 0)
  return i < 0 ? null : [x + keyAt(lines[i]) - 2, from(it!) + i * 11 - 9, width(KEY) + 4, 12, from(it!) + lines.length * 11 - 5]
}

export function about(g: Ctx, pick: Item, x: number, wide: number, owned = false, needs = '', lit = false) {
  const lines = rows(pick, wide), top = from(pick)
  text(g, pick.name, x, 178, UI.gold)
  if (owned) text(g, '(Owned)', x + width(pick.name) + 4, 178, UI.accent)
  if (MANUAL.test(pick.text)) text(g, 'Manual', x, 190, UI.ally)
  lines.forEach((line, i) => keyed(g, line, x, top + i * 11, UI.text, lit))
  if (needs) demand(g, needs, x, top + lines.length * 11 - 3)
}
