import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { gain } from '../blood/gain'
import { gem, orb } from '../parts/icons'
import { text, width } from '../text/text'

const change = gain(), L = 32, PURSE = 118, LOW = 322

export function head(g: Ctx, name: string, side: number) {
  const n = String(Math.round(side ? save.points : save.blood)), x = PURSE - width(n) * 2
  text(g, name, L, 48, UI.text, undefined, undefined, 2)
  text(g, n, PURSE, LOW, side ? UI.gold : UI.text, 'r', undefined, 2)
  if (side) gem(g, x - 9, LOW - 7, UI.gold)
  else orb(g, x - 8, LOW - 7), change(g, save.blood, PURSE, LOW - 18, 'r')
  g.fillStyle = UI.line
  for (const at of [136, 364]) g.fillRect(at, 28, 1, 304)
}
