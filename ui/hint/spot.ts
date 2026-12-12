import { clamp } from '../../core/math/clamp'
import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { SPOT } from '../../data/game/hints'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { reach } from '../../world/creatures/draw'
import type { Prey } from '../../world/creatures/prey'
import { key } from '../parts/key'
import { text, width } from '../text/text'

const shade = ctx(mk(W, H))

export function spot(g: Ctx, p: Prey, [sx, sy]: number[], u: number) {
  const a = u < 0 ? clamp(-u / SPOT.out) : clamp(u / SPOT.in), qx = Math.round(p.x), qy = Math.round(p.y - p.h * .7), rq = Math.max(SPOT.ring, Math.ceil(reach(p)) + 6), spots = [[sx, sy, SPOT.slot], [qx, qy, rq]]
  shade.fillStyle = UI.night
  shade.fillRect(0, 0, W, H)
  for (const [x, y, R] of spots) for (let j = -R; j <= R; j++) {
    const d = Math.floor(Math.sqrt(R * R - j * j))
    shade.clearRect(x - d, y + j, 2 * d + 1, 1)
  }
  g.globalAlpha = SPOT.dim * a
  g.drawImage(shade.canvas, 0, 0)
  g.globalAlpha = a
  g.fillStyle = UI.gold
  for (const [x, y, R] of spots) for (let i = 0, n = Math.ceil(R * 7); i < n; i++) g.fillRect(Math.round(x + Math.cos(i / n * 6.283) * (R + 1)), Math.round(y + Math.sin(i / n * 6.283) * (R + 1)), 1, 1)
  const dx = qx - sx, dy = qy - sy, d = Math.hypot(dx, dy)
  for (let i = SPOT.slot + 2; i <= d - rq - 2; i++) g.fillRect(Math.round(sx + dx * i / d), Math.round(sy + dy * i / d), 1, 1)
  const x = Math.round(sx - (width(SPOT.say) + 15) / 2), y = sy - SPOT.slot - 6
  text(g, SPOT.say, x, y, UI.text, undefined, UI.panel)
  key(g, x + width(SPOT.say) + 4, y - 9, '1', u < 0)
  g.globalAlpha = 1
}
