import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { panel } from '../../ui/parts/panel'
import { text } from '../../ui/text/text'
import { disc, icon, LINES, NAME, out, ring, span } from './draw'

const FROM = [137, 72], TO = [320, 172], BW = 300, BH = 52, BX = (W - BW) / 2, BY = 266, RATE = 45, TYPE = .95
let box: HTMLCanvasElement | undefined

export function item(g: Ctx, t: number) {
  const leave = 1 - span(t, 4.6, 5.3)
  if (leave <= 0) return
  g.globalAlpha = .72 * span(t, 0, .3) * leave
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  const rise = out(span(t, 0, .7)), k = rise < .35 ? 1 : rise < .7 ? 2 : 3, s = 13 * k
  const cx = Math.round(FROM[0] + (TO[0] - FROM[0]) * rise), cy = Math.round(FROM[1] + (TO[1] - FROM[1]) * rise), glow = span(t, .6, .9) * leave, burst = span(t, .7, 1.25)
  g.globalCompositeOperation = 'lighter'
  for (const [r, a] of [[32, .1], [25, .12], [18, .16]]) {
    g.globalAlpha = a * glow
    disc(g, cx, cy, r, UI.gold)
  }
  g.globalCompositeOperation = 'source-over'
  if (burst > 0 && burst < 1) {
    g.globalAlpha = (1 - burst) * leave
    ring(g, cx, cy, Math.round(16 + 32 * out(burst)), UI.gold)
  }
  g.globalAlpha = leave
  icon(g, cx - (s >> 1), cy - (s >> 1), k)
  const pop = span(t, .75, .95)
  if (pop <= 0) return
  g.globalAlpha = pop * leave * .94
  const y = BY + Math.round(6 * (1 - pop))
  if (!box) panel(ctx(box = mk(BW, BH)), 0, 0, BW, BH, UI.faint, UI.panel)
  g.drawImage(box, BX, y)
  g.globalAlpha = leave
  let left = Math.max(0, Math.floor((t - TYPE) * RATE))
  ;[NAME, ...LINES].forEach((l, i) => {
    const part = l.slice(0, Math.max(0, left))
    left -= l.length
    if (part) text(g, part, BX + 12, y + 16 + i * 11 + (i ? 3 : 0), i ? UI.text : UI.gold)
  })
  if (left > 0 && (t - TYPE) % .6 < .4) {
    g.fillStyle = UI.gold
    for (let j = 0; j < 3; j++) g.fillRect(BX + BW - 14 + j, y + BH - 11 + j, 5 - 2 * j, 1)
  }
  g.globalAlpha = 1
}
