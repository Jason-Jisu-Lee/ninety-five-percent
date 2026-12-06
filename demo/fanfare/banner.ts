import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import { text } from '../../ui/text/text'
import { LINES, NAME, span, spaced } from './draw'

const MID = 178, HALF = 52, TITLE = NAME.toUpperCase(), K = 3, Y = MID - 6

export function banner(g: Ctx, t: number) {
  const leave = 1 - span(t, 4.6, 5.4), band = span(t, 0, .45) * leave
  if (band <= 0) return
  g.fillStyle = '#000'
  for (let dy = -HALF; dy <= HALF; dy++) {
    g.globalAlpha = band * .92 * (1 - (Math.abs(dy) / HALF) ** 2.6)
    g.fillRect(0, MID + dy, W, 1)
  }
  const show = span(t, .2, .9) * leave, warm = span(t, .2, 1.3)
  g.globalAlpha = show * .45
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) spaced(g, TITLE, W / 2 + dx, Y + dy, '#8f7642', K, K)
  g.globalAlpha = show
  spaced(g, TITLE, W / 2, Y, UI.gold, K, K)
  if (warm < 1) {
    g.globalAlpha = show * (1 - warm) ** 2
    spaced(g, TITLE, W / 2, Y, '#fff4d6', K, K)
  }
  g.globalAlpha = span(t, .7, 1.2) * leave
  LINES.forEach((l, i) => text(g, l, W / 2, MID + 16 + i * 11, UI.border, 'c'))
  g.globalAlpha = 1
}
