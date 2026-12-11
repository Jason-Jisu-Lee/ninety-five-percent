import type { Ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { key } from '../ui/parts/key'
import { text, width } from '../ui/text/text'

export const long = (a: string, b = '') => width(a) + 15 + (b ? width(b) + 4 : 0)

export function cue(g: Ctx, x: number, y: number, down: boolean, a: string, b = '') {
  text(g, a, x, y, UI.text, undefined, UI.panel)
  key(g, x + width(a) + 4, y - 9, '1', down)
  if (b) text(g, b, x + width(a) + 19, y, UI.text, undefined, UI.panel)
}
