import { clamp } from '../../core/math/clamp'
import { own, save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { PREY } from '../../data/enemies/enemies'
import { GHOST } from '../../data/game/ghost'
import { FOREST, UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { top } from '../../world/creatures/ghost'
import type { Prey } from '../../world/creatures/prey'
import { LIFE } from '../parts/bar'
import { key } from '../parts/key'
import { box } from '../parts/panel'
import { text, width } from '../text/text'

export function tag(g: Ctx, p: Prey, reach: number, under: boolean, tap = false, busy = false) {
  const k = PREY[p.kind], name = (p.ghost ? 'Ghost ' : p.gold ? 'Golden ' : '') + k.name, w = Math.max(width(name), 22) + 10, x = clamp(Math.round(p.x - w / 2), 2, W - w - 2), py = Math.round(p.y - p.h * .7)
  const y = Math.min(H - 21, under || py - reach - 23 < 28 ? py + reach + 5 : py - reach - 23), at = x + w + 13 < W ? x + w + 2 : x - 13, bx = x + (w - LIFE >> 1)
  box(g, x, y, w, 19, UI.border, UI.panel)
  text(g, name, x + w / 2, y + 11, p.ghost ? GHOST.ink : p.gold ? FOREST.yellow : UI.text, 'c')
  g.fillStyle = UI.line
  g.fillRect(bx, y + 14, LIFE, 2)
  g.fillStyle = UI.foe
  g.fillRect(bx, y + 14, Math.ceil(LIFE * clamp(p.hp / top(p))), 2)
  if (own('auto') || !busy && (!save.fed || p.kind !== 'fruitfly')) key(g, at, y + 3, 'A', tap)
}
