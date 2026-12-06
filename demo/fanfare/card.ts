import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { text } from '../../ui/text/text'
import { back, disc, icon, LINES, NAME, ring, span } from './draw'

const CW = 304, CH = 86, X = (W - CW) / 2, Y = (H - CH) / 2, HIT = .2, PLATE = 25, PAD = 5
let made: HTMLCanvasElement | undefined

function body() {
  if (made) return made
  const c = made = mk(CW + 2 * PAD, CH + 2 * PAD), g = ctx(c), x = PAD, y = PAD
  g.fillStyle = UI.panel
  g.fillRect(x, y, CW, CH)
  for (const [col, d] of [[UI.gold, -1], ['#5c4a2a', 0]] as const) {
    g.fillStyle = col
    g.fillRect(x + d, y + d, CW - 2 * d, 1)
    g.fillRect(x + d, y + CH - 1 - d, CW - 2 * d, 1)
    g.fillRect(x + d, y + d, 1, CH - 2 * d)
    g.fillRect(x + CW - 1 - d, y + d, 1, CH - 2 * d)
  }
  g.fillStyle = UI.gold
  for (const [cx, cy, sx, sy] of [[x - 4, y - 4, 1, 1], [x + CW + 3, y - 4, -1, 1], [x - 4, y + CH + 3, 1, -1], [x + CW + 3, y + CH + 3, -1, -1]]) {
    g.fillRect(Math.min(cx, cx + 5 * sx), cy, 6, 1)
    g.fillRect(cx, Math.min(cy, cy + 5 * sy), 1, 6)
  }
  const px = x + 12 + PLATE, py = y + CH / 2
  disc(g, px, py, PLATE, '#16201c')
  ring(g, px, py, PLATE, UI.gold)
  ring(g, px, py, PLATE - 2, '#5c4a2a')
  icon(g, px - 19, py - 19, 3)
  text(g, NAME, x + 2 * PLATE + 26, y + 30, UI.gold, undefined, undefined, 2)
  LINES.forEach((l, i) => text(g, l, x + 2 * PLATE + 26, y + 50 + i * 11, UI.text))
  return c
}

export function card(g: Ctx, t: number) {
  const leave = 1 - span(t, 4.6, 5.2)
  if (leave <= 0) return
  g.globalAlpha = .45 * span(t, 0, .2) * leave
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  const quake = t > HIT && t < HIT + .18 ? Math.round(Math.sin(t * 95) * 2 * (1 - (t - HIT) / .18)) : 0
  const x = Math.round(W + 8 + (X - W - 8) * back(span(t, 0, .34))) + quake, y = Y + (quake && Math.round(quake / 2))
  if (t < .3) {
    g.fillStyle = UI.gold
    g.globalAlpha = .5 * (1 - t / .3)
    for (const [dy, len] of [[12, 60], [30, 90], [56, 70], [74, 50]]) g.fillRect(x + CW + 6, y + dy, Math.round(len * (1 - t / .3)), 1)
  }
  g.globalAlpha = leave
  g.drawImage(body(), x - PAD, y - PAD)
  if (t >= HIT) {
    g.globalAlpha = .95 * (1 - span(t, HIT, HIT + .22)) * leave
    g.fillStyle = '#ffffff'
    g.fillRect(x - 1, y - 1, CW + 2, CH + 2)
  }
  const sweep = span(t, .55, 1.05)
  if (sweep > 0 && sweep < 1) {
    g.globalAlpha = .35 * leave
    g.fillStyle = '#ffffff'
    for (let r = 1; r < CH - 1; r++) {
      const gx = Math.round(x - 40 + (CW + 80) * sweep - r * .45)
      const a = Math.max(x + 1, gx), b = Math.min(x + CW - 1, gx + 6)
      if (b > a) g.fillRect(a, y + r, b - a, 1)
    }
  }
  g.globalAlpha = 1
}
