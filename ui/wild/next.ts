import { sound } from '../../audio/player/sound'
import { shake } from '../../core/math/shake'
import { afford, save } from '../../core/save/save'
import { barred, early, lacks } from '../../core/save/wild'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { NEEDS } from '../../data/lair/open'
import { WILD, type Wild } from '../../data/game/wild'
import { where } from '../../world/place/place'
import { foe } from '../enemy/card'
import { NO } from '../recall/button'
import { demand } from '../parts/demand'
import { details, DW } from '../parts/details'
import { text, width } from '../text/text'
import { card, GAP, PEEK, RISE, tall } from './card'

const label = (w: Wild) => w.kind ? [w.name] : ['Expansion:', w.name], REACH = 6, GRACE = 280, BAR = 'Requires a second Dragonfly', STAY = 1.5, FADE = 3
const lacking = (w: Wild) => early(w) ? NO[0] : `Requires ${NEEDS[w.kind!][0]}${NEEDS[w.kind!][1] > 1 ? ' level ' + NEEDS[w.kind!][1] : ''}`

const CW = Math.max(62, ...WILD.flatMap(w => label(w).map(l => width(l) + 10)))
const X = W - 8 - CW * 2 - GAP
export const SLOTS = [X, H - PEEK, CW * 2 + GAP, PEEK - 4]
const now = () => save.fed && !(WILD[save.got]?.kind && WILD[save.got].stage > where.stage) ? WILD[save.got] : undefined
const after = () => now()?.kind ? WILD[save.got + 1] : undefined
const spot = () => X + +!after() * (CW + GAP)

export function nextWild(buy: () => void) {
  let hot = false, open = false, left = 0, mx = -1, my = -1, box = [0, 0, 0], no = -9
  const can = () => afford(now()?.cost) && !barred(now())
  const on = (x: number, y: number, wide: number) => !!now() && x >= spot() && x < spot() + wide && y >= H - tall(label(now()!)) - RISE
  const inside = (x: number, y: number) => open && x >= box[0] - REACH && x < box[0] + DW + REACH && y >= box[1] - REACH && y < box[1] + box[2] + REACH
  return {
    close: () => void (open = hot = false),
    balk: () => void (no = performance.now() / 1000),
    hover(x: number, y: number) {
      const was = hot
      ;[mx, my, hot] = [x, y, on(x, y, CW)]
      if (hot && !was) sound('tap')
      if (hot || inside(x, y)) [open, left] = [!!now()?.kind, 0]
      else if (open) left ||= performance.now()
      return hot && can() || inside(x, y)
    },
    click(x: number, y: number) {
      const hit = on(x, y, after() ? CW * 2 + GAP : CW) || inside(x, y)
      if (on(x, y, CW)) buy()
      return hit
    },
    draw(g: Ctx) {
      const w = now(), next = after(), since = performance.now() / 1000 - no
      if (left && performance.now() - left > GRACE) open = false
      if (!w) return
      if (next) card(g, X + CW + GAP, CW, [], next.cost, false, false)
      const y = card(g, spot() + shake(since, .24), CW, label(w), w.cost, can(), hot || open)
      if (open && w.kind) box = details(g, foe(w.kind), t => [W - 8 - DW, y - 6 - t], mx, my)
      if (open && barred(w)) demand(g, BAR, box[0], box[1] - 21)
      if (!open || since >= FADE || !lacks(w)) return
      g.globalAlpha = Math.min(1, (FADE - since) / (FADE - STAY))
      text(g, lacking(w), Math.min(box[0] + 5, W - 8 - width(lacking(w))), box[1] - 9, UI.foe, undefined, UI.panel)
      g.globalAlpha = 1
    },
  }
}
