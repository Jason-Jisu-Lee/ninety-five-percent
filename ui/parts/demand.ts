import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text, width } from '../text/text'
import { box } from './panel'

export function demand(g: Ctx, say: string, x: number, y: number) {
  box(g, x, y, width(say) + 10, 18, UI.foe, UI.panel)
  text(g, say, x + 5, y + 12, UI.foe)
}
