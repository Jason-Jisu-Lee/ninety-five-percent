import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text, width } from '../text/text'
import { box } from './panel'

export function demand(g: Ctx, say: string, x: number, y: number) {
  const lines = say.split('\n')
  box(g, x, y, Math.max(...lines.map(width)) + 10, lines.length * 11 + 7, UI.foe, UI.panel)
  lines.forEach((l, i) => text(g, l, x + 5, y + 12 + i * 11, UI.foe))
}
