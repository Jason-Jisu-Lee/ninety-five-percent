import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'

export function dot(g: Ctx, x: number, y: number) {
  g.fillStyle = UI.panel
  g.fillRect(x - 1, y - 1, 5, 5)
  g.fillStyle = UI.gold
  g.fillRect(x, y, 3, 3)
}
