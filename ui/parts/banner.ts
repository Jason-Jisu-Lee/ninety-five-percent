import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import { text } from '../text/text'

export function banner(g: Ctx, title: string, lines: string[], u: number, hold: number, k = 1) {
  const s = k + 1 >> 1
  g.globalAlpha = clamp(Math.min(u / .25, (hold - u) / .4))
  text(g, title, W / 2, 62 + 10 * k, UI.gold, 'c', UI.panel, k)
  lines.forEach((line, i) => text(g, line, W / 2, 72 + 16 * k + i * 12 * s, UI.text, 'c', UI.panel, s))
  g.globalAlpha = 1
}
