import { clamp } from '../core/math/clamp'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { SLOT } from './teachBar'
import type { Hunt } from './teachHunt'
import { cue } from './teachKey'

export const WAIT = .5
const shade = ctx(mk(W, H)), IN = .3, OUT = .25, DOWN = .15

export function freeze(s: Hunt) {
  let on = -1, off = -1, r = 0
  const live = () => on >= 0 && off < 0
  return {
    live,
    step(now: number) {
      r = now
      if (on < 0 && !s.uses() && s.ready() && s.since() >= WAIT) on = r
    },
    press() {
      if (live()) off = r
    },
    draw(g: Ctx) {
      const a = off < 0 ? clamp((r - on) / IN) : 1 - clamp((r - off) / OUT), [px, py] = s.at(), spots = [[SLOT[0] + 8, SLOT[1] + 11, 16], [px - 3, py - 6, 25]], [[sx, sy, rs], [qx, qy, rq]] = spots
      if (on < 0 || a <= 0) return
      shade.fillStyle = UI.night
      shade.fillRect(0, 0, W, H)
      for (const [x, y, R] of spots) for (let j = -R; j <= R; j++) {
        const d = Math.floor(Math.sqrt(R * R - j * j))
        shade.clearRect(x - d, y + j, 2 * d + 1, 1)
      }
      g.globalAlpha = .72 * a
      g.drawImage(shade.canvas, 0, 0)
      g.globalAlpha = a
      g.fillStyle = UI.gold
      for (const [x, y, R] of spots) for (let i = 0, n = Math.ceil(R * 7); i < n; i++) g.fillRect(Math.round(x + Math.cos(i / n * 6.283) * (R + 1)), Math.round(y + Math.sin(i / n * 6.283) * (R + 1)), 1, 1)
      const dx = qx - sx, dy = qy - sy, d = Math.hypot(dx, dy)
      for (let i = rs + 2; i <= d - rq - 2; i++) g.fillRect(Math.round(sx + dx * i / d), Math.round(sy + dy * i / d), 1, 1)
      cue(g, SLOT[0] + 31, SLOT[1] + 11, s.ago() < DOWN, 'Press', 'to Clamp')
      g.globalAlpha = 1
    },
  }
}
