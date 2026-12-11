import { num, short } from '../../core/math/num'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { orb } from '../parts/icons'
import { text, width } from '../text/text'

export function blood(g: Ctx, n: number, exact: boolean, lit: boolean) {
  const shown = !exact ? short(Math.round(n), true) : n < 10000 ? num(n) : String(Math.round(n))
  orb(g, 16, 15, '', UI.panel)
  text(g, shown, 24, 19, lit ? UI.gold : UI.text, undefined, UI.panel)
  return 24 + width(shown)
}
