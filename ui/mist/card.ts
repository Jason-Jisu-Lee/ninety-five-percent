import { sound } from '../../audio/player/sound'
import { own } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { MIST } from '../../data/game/mist'
import { UI } from '../../data/look/palette'
import { H } from '../../data/look/screen'
import { ring } from '../../world/creatures/mist'
import { span } from '../../world/creatures/span'
import type { Sim } from '../../world/hunt/sim'
import { badge } from '../parts/badge'
import { panel } from '../parts/panel'
import { text, width } from '../text/text'
import { GAP, PEEK } from '../wild/card'
import { SLOTS } from '../wild/next'

const NAME = 'Nectar Mist', LIFT = 4, CW = width(NAME) + 10, X = SLOTS[0] - CW - GAP

export function mistCard() {
  let sim: Sim | null = null, aim = false, mx = -1, my = -1, hot = false
  const left = () => MIST.charges - sim!.herd.mists, shown = () => !!sim && own('mist') > 0 && !own('spray') && left() > 0 && sim.prey.list.length > 0
  const onCard = (x: number, y: number) => x >= X && x < X + CW && y >= H - PEEK - LIFT
  return {
    hover(x: number, y: number) {
      ;[mx, my] = [x, y]
      const was = hot
      hot = shown() && !aim && onCard(x, y)
      if (hot && !was) sound('tap')
      return hot
    },
    click(x: number, y: number, b = 0) {
      if (!shown()) return false
      if (!aim) return onCard(x, y) && (aim = true, sound('tap'), true)
      const off = b === 2 || onCard(x, y), p = off ? null : sim!.prey.at(x, y, null), hit = !!p && !p.mist
      if (hit) p!.mist = true, sim!.herd.mists++, sound('cork')
      aim = !off && !hit
      return true
    },
    cancel() {
      const was = shown() && aim
      aim = false
      return was
    },
    draw(g: Ctx, now: Sim) {
      if (now !== sim) [sim, aim] = [now, false]
      if (!shown()) return void (aim = false)
      const lift = +(hot && !aim) * LIFT, y = H - PEEK - lift, p = aim ? sim!.prey.at(mx, my, null) : null
      panel(g, X, y, CW, H - y + 10, hot ? UI.text : UI.gold, UI.night)
      badge(g, NAME, X + (CW >> 1) - 6, H - PEEK + 3 - lift)
      text(g, String(left()), X + CW - 4, H - PEEK + 12 - lift, UI.text, 'r')
      text(g, NAME, X + (CW >> 1), H - 6 - lift, aim ? UI.text : UI.gold, 'c')
      if (aim) ring(g, p ? Math.round(p.x) : mx, p ? Math.round(p.y - p.h * .7) : my, performance.now() / 1000, p ? span(p) : MIST.aim)
    },
  }
}
