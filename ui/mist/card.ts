import { sound } from '../../audio/player/sound'
import { clamp } from '../../core/math/clamp'
import { own } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { PREY, type Kind } from '../../data/enemies/enemies'
import { MIST } from '../../data/game/mist'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { ring } from '../../world/creatures/mist'
import type { Sim } from '../../world/hunt/sim'
import { badge } from '../parts/badge'
import { panel } from '../parts/panel'
import { text, width } from '../text/text'
import { GAP, PEEK } from '../wild/card'
import { SLOTS } from '../wild/next'

const NAME = 'Nectar Mist', ROW = 13, LIFT = 4, ORDER = Object.keys(PREY)
const CW = Math.max(width(NAME) + 10, ...Object.values(PREY).map(p => width(p.name) + 18)), X = SLOTS[0] - CW - GAP

export function mistCard() {
  let sim: Sim | null = null, mode: 'idle' | 'open' | 'aim' = 'idle', kind: Kind | null = null, mx = -1, my = -1, hot = false
  const kinds = () => sim ? [...new Set(sim.prey.list.map(p => p.kind))].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)) : []
  const shown = () => !!sim && own('mist') > 0 && !own('spray') && !sim.prey.mist && kinds().length > 0
  const top = () => H - PEEK - (mode === 'open' ? kinds().length * ROW + 6 : 0)
  const onCard = (x: number, y: number) => x >= X && x < X + CW && y >= H - PEEK - LIFT
  const row = (x: number, y: number) => mode === 'open' && x >= X && x < X + CW ? Math.floor((y - top() - 3) / ROW) : -1
  return {
    hover(x: number, y: number) {
      ;[mx, my] = [x, y]
      const was = hot
      hot = shown() && mode !== 'aim' && onCard(x, y)
      if (hot && !was) sound('tap')
      return shown() && mode !== 'aim' && (hot || row(x, y) >= 0 && row(x, y) < kinds().length)
    },
    click(x: number, y: number, b = 0) {
      if (!shown()) return false
      const i = row(x, y), list = kinds()
      if (mode === 'aim') {
        if (b !== 2 && !onCard(x, y)) sim!.prey.lure(kind!, clamp(x, MIST.reach, W - MIST.reach), clamp(y, 24 + MIST.reach * .6, H - MIST.reach * .6)), sound('cork')
        return void (mode = 'idle'), true
      }
      if (mode === 'open' && i >= 0 && i < list.length) return [kind, mode] = [list[i], 'aim'], sound('tap'), true
      if (onCard(x, y)) return mode = mode === 'idle' ? 'open' : 'idle', sound('tap'), true
      mode = 'idle'
      return false
    },
    cancel() {
      const was = shown() && mode !== 'idle'
      mode = 'idle'
      return was
    },
    draw(g: Ctx, now: Sim) {
      if (now !== sim) [sim, mode] = [now, 'idle']
      if (!shown()) return void (mode = 'idle')
      const list = kinds(), lift = +(hot && mode === 'idle') * LIFT, y = top() - lift, over = row(mx, my)
      panel(g, X, y, CW, H - y + 10, hot ? UI.text : UI.gold, UI.night)
      list.forEach((k, i) => mode === 'open' && text(g, PREY[k].name, X + (CW >> 1), y + 13 + i * ROW, over === i ? UI.gold : UI.text, 'c'))
      badge(g, NAME, X + (CW >> 1) - 6, H - PEEK + 3 - lift)
      text(g, NAME, X + (CW >> 1), H - 6 - lift, mode === 'aim' ? UI.text : UI.gold, 'c')
      if (mode === 'aim') ring(g, mx, my, performance.now() / 1000)
    },
  }
}
