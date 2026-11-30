import { sound } from '../../audio/player/sound'
import { shake } from '../../core/math/shake'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { SPOT } from '../feast/button'
import { disc } from '../parts/disc'
import { gem } from '../parts/icons'
import { note } from '../parts/note'
import { width } from '../text/text'

const TIP = ['Evolve', 'Requires ?????'], BOX = Math.max(...TIP.map(width)) + 10 | 1, R = 16, CX = SPOT[0] + R * 2 + 4, CY = SPOT[1]

export function evolveButton() {
  let hot = false, no = -9
  const on = (x: number, y: number) => Math.hypot(x - CX, y - CY) < R + 1, now = () => performance.now() / 1000
  return {
    hover(x: number, y: number) {
      if (on(x, y) && !hot) sound('hover')
      return hot = on(x, y)
    },
    click(x: number, y: number) {
      if (on(x, y)) no = now(), sound('tired')
      return on(x, y)
    },
    draw(g: Ctx) {
      const x = CX + shake(now() - no, .24)
      disc(g, x, CY, R, hot ? UI.gold : UI.line)
      gem(g, x, CY, hot ? UI.gold : UI.text, 6)
      if (hot) note(g, TIP, CX - (BOX >> 1), CY - R - 4, false, true, BOX)
    },
  }
}
