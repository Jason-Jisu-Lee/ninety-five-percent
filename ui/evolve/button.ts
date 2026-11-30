import { sound } from '../../audio/player/sound'
import { shake } from '../../core/math/shake'
import { past } from '../../core/save/armed'
import { afford, progress, save, spend, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { EVOLVE } from '../../data/game/map'
import { UI } from '../../data/look/palette'
import { SPOT } from '../feast/button'
import { disc } from '../parts/disc'
import { gem, orb } from '../parts/icons'
import { note } from '../parts/note'
import { text, width } from '../text/text'

const TIP = ['Complete Demo', ''], BOX = width(TIP[0]) + 10 | 1, R = 16, CX = SPOT[0] + R * 2 + 4, CY = SPOT[1], LEFT = CX - (BOX >> 1), LOW = CY - R - 10

export function evolveButton(done: () => void) {
  let hot = false, no = -9
  const on = (x: number, y: number) => Math.hypot(x - CX, y - CY) < R + 1, now = () => performance.now() / 1000
  return {
    on: () => past('marsh') && !save.evolved,
    hover(x: number, y: number) {
      if (on(x, y) && !hot) sound('hover')
      hot = on(x, y)
      return hot && afford(EVOLVE)
    },
    click(x: number, y: number) {
      if (!on(x, y)) return false
      if (!afford(EVOLVE)) return no = now(), sound('tired'), true
      spend(EVOLVE)
      save.evolved = true
      sound('buy')
      progress('evolve')
      store()
      done()
      return true
    },
    draw(g: Ctx) {
      const x = CX + shake(now() - no, .24), can = afford(EVOLVE)
      disc(g, x, CY, R, hot ? UI.gold : UI.line)
      gem(g, x, CY, hot ? UI.gold : UI.text, 6)
      if (!hot) return
      note(g, TIP, LEFT, CY - R - 4, false, true, BOX)
      orb(g, LEFT + 7, LOW - 4, can ? '' : UI.dim)
      text(g, String(EVOLVE), LEFT + 13, LOW, can ? UI.text : UI.dim)
    },
  }
}
