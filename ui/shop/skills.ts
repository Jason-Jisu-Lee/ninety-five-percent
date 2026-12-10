import { sound } from '../../audio/player/sound'
import { own } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { MIST } from '../../data/game/mist'
import { UI } from '../../data/look/palette'
import { ring } from '../../world/creatures/mist'
import type { Sim } from '../../world/hunt/sim'
import { badge } from '../parts/badge'
import { sweep } from '../parts/disc'
import { note } from '../parts/note'
import { box } from '../parts/panel'
import { tiny } from '../text/tiny'

const NAME = 'Nectar Mist', SIZE = 17

export function skills() {
  let sim: Sim | null = null, aim = false, hot = false, mx = -1, my = -1, x0 = -99, y0 = 0
  const has = () => !!sim && own('mist') > 0 && !own('spray'), wait = () => Math.max(0, sim!.herd.mists - sim!.prey.now)
  const on = (x: number, y: number) => has() && x >= x0 && x < x0 + SIZE && y >= y0 && y < y0 + SIZE
  const cast = (i: number) => {
    if (i || !has() || sim!.away) return
    if (wait()) return void sound('tired')
    aim = !aim
    sound('tap')
  }
  const watch = (now: Sim) => void (now !== sim && ([sim, aim] = [now, false]))
  return {
    cast,
    watch,
    wide: () => has() ? SIZE + 12 : 0,
    cancel() {
      const was = aim
      aim = false
      return was
    },
    hover(x: number, y: number) {
      const was = hot
      ;[mx, my, hot] = [x, y, on(x, y)]
      if (hot && !was) sound('tap')
      return hot
    },
    click(x: number, y: number, b: number) {
      if (on(x, y)) return cast(0), true
      if (!aim) return false
      aim = false
      if (b === 2) return true
      sim!.prey.fog(x, y)
      sim!.herd.mists = sim!.prey.now + MIST.cool
      sound('mist')
      return true
    },
    draw(g: Ctx, now: Sim, x: number, y: number) {
      watch(now)
      if (!has()) return void (aim = false)
      const part = wait() / MIST.cool
      ;[x0, y0] = [x + 6, y + 6]
      box(g, x0, y0, SIZE, SIZE, aim ? UI.gold : hot ? UI.border : UI.line, UI.panel)
      g.globalAlpha = part ? .45 : 1
      badge(g, NAME, x0 + 2, y0 + 2)
      g.globalAlpha = 1
      if (part) sweep(g, x0 + 8, y0 + 8, 7, 1, UI.text, 1 - part, false)
      tiny(g, '1', x0 + 7, y0 + 21, part ? UI.dim : UI.text)
    },
    over(g: Ctx) {
      if (aim) ring(g, mx, my, performance.now() / 1000, MIST.reach)
      else if (hot) note(g, [NAME], x0, y0 - 4, false, true)
    },
  }
}
