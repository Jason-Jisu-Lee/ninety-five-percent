import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { panel } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { disc, out, ring, span } from './draw'
import { FH, FW, N, Z } from './sprites'

export const END = 7.5, DONE = 10
const SAY = 'You feel its body changing', FROM = [137, 288], TO = [320, 166], AT = 1.5, BOX = 2, TYPE = BOX + .2, RATE = 45
const BW = width(SAY) + 36, BH = 26, BX = (W - BW) >> 1, BY = 262, o = ctx(mk(FW, FH))
let box: HTMLCanvasElement | undefined

export function moment(g: Ctx, t: number, shut: number, mix: (o: Ctx, p: number) => void) {
  const leave = Math.min(1 - span(t, DONE - .8, DONE), 1 - span(t - shut, 0, .3))
  if (leave <= 0) return
  g.globalAlpha = .72 * span(t, 0, .3) * leave
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  const rise = out(span(t, 0, .7)), k = Math.min(Z, 1 + Math.floor(rise * Z)), burst = span(t, .7, 1.25)
  const cx = Math.round(FROM[0] + (TO[0] - FROM[0]) * rise), cy = Math.round(FROM[1] + (TO[1] - FROM[1]) * rise)
  const glow = (.45 * span(t, .6, .9) + .55 * span(t, END - .3, END + .6)) * (.9 + .1 * Math.sin(t * 2.4)) * leave
  g.globalCompositeOperation = 'lighter'
  for (const [r, a] of [[64, .07], [50, .09], [36, .12]]) {
    g.globalAlpha = a * glow
    disc(g, cx, cy - 22, r, UI.gold)
  }
  g.globalCompositeOperation = 'source-over'
  if (burst > 0 && burst < 1) {
    g.globalAlpha = (1 - burst) * leave
    ring(g, cx, cy, Math.round(40 + 50 * out(burst)), UI.gold)
  }
  o.clearRect(0, 0, FW, FH)
  mix(o, Math.max(0, (t - AT) / (END - AT) * (N - 1)))
  g.globalAlpha = leave
  g.drawImage(o.canvas, cx - (FW * k >> 1), cy - (FH * k >> 1), FW * k, FH * k)
  const pop = span(t, BOX, BOX + .2)
  if (pop > 0) {
    const y = BY + Math.round(6 * (1 - pop)), n = Math.floor((t - TYPE) * RATE)
    g.globalAlpha = .94 * pop * leave
    if (!box) panel(ctx(box = mk(BW, BH)), 0, 0, BW, BH, UI.faint, UI.panel)
    g.drawImage(box, BX, y)
    g.globalAlpha = leave
    if (n > 0) text(g, SAY.slice(0, n), BX + 12, y + 16, UI.text)
    if (t >= END && t < shut && (t - END) % .6 < .4) {
      g.fillStyle = UI.gold
      for (let j = 0; j < 3; j++) g.fillRect(BX + BW - 14 + j, y + BH - 11 + j, 5 - 2 * j, 1)
    }
  }
  g.globalAlpha = 1
}
