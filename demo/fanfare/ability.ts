import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { text } from '../../ui/text/text'
import { icon, LINES, NAME, out, ring, span } from './draw'

const CX = W / 2, CY = 116, K = 4, S = 13 * K, LINE = 196

export function ability(g: Ctx, t: number) {
  const leave = 1 - span(t, 4.6, 5.4), dark = span(t, 0, .35) * leave
  if (dark <= 0) return
  g.globalAlpha = dark * .93
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  if (t >= .3) {
    const pop = span(t, .3, .9), r = Math.round(10 + 72 * out(pop))
    g.globalAlpha = (1 - pop) * leave
    ring(g, CX, CY, r, UI.text)
    ring(g, CX, CY, r + 1, UI.dim)
    g.globalAlpha = leave
    icon(g, CX - (S >> 1), CY - (S >> 1), K, t < .4 ? '#ffffff' : '')
  }
  g.globalAlpha = span(t, .55, 1) * leave
  text(g, NAME, CX, 184, UI.text, 'c', undefined, 2)
  const w = Math.round(80 * out(span(t, .65, 1.15)))
  g.globalAlpha = leave
  g.fillStyle = UI.dim
  g.fillRect(CX - w, LINE, 2 * w + 1, 1)
  if (w > 4) {
    g.fillStyle = UI.border
    for (let j = -2; j <= 2; j++) g.fillRect(CX - (2 - Math.abs(j)), LINE + j, 2 * (2 - Math.abs(j)) + 1, 1)
  }
  g.globalAlpha = span(t, .9, 1.3) * leave
  LINES.forEach((l, i) => text(g, l, CX, 216 + i * 11, UI.border, 'c'))
  g.globalAlpha = span(t, 1.7, 2.2) * leave
  text(g, 'Click to continue', CX, 318, UI.dim, 'c')
  g.globalAlpha = 1
}
