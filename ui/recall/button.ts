import { sound } from '../../audio/player/sound'
import { shake } from '../../core/math/shake'
import type { Ctx } from '../../core/screen/canvas'
import { RECALL } from '../../data/game/map'
import { LAIR } from '../../data/look/lair'
import { UI } from '../../data/look/palette'
import { H } from '../../data/look/screen'
import { G } from '../../world/game/state'
import { disc, sweep } from '../parts/disc'
import { note } from '../parts/note'
import { width } from '../text/text'

const TIP = ['Return to Lair'], BOX = width(TIP[0]) + 10 | 1, R = 16, CX = 8 + (BOX >> 1), CY = H - 8 - R, LIFT = 11
const INK: Record<string, string[]> = { '#': [UI.text, UI.gold], o: [UI.text, UI.gold], s: ['#a8a294', '#8f7642'] }

export const SPOT = [CX, CY, R + 2, R + 2]

export function recallButton(press: () => void, drop: () => void, tap: () => void) {
  let hot = false, down = -9
  const on = (x: number, y: number) => Math.hypot(x - CX, y - CY) < R + 1, now = () => performance.now() / 1000
  return {
    hover(x: number, y: number) {
      if (on(x, y) && !hot) sound('hover')
      if (hot && !on(x, y)) drop()
      return hot = on(x, y)
    },
    click(x: number, y: number) {
      if (on(x, y)) press(), down = now()
      return on(x, y)
    },
    lift() {
      if (hot && now() - down < RECALL.tap) tap()
      down = -9
      drop()
    },
    draw(g: Ctx, dy: number) {
      const cut = G.cut < RECALL.shake, part = G.cast >= 0 ? G.cast / RECALL.time : cut ? G.part : +(G.lit < RECALL.flash)
      disc(g, CX, CY + dy, R, hot ? UI.gold : UI.line)
      if (part) sweep(g, CX + shake(G.cut, RECALL.shake), CY + dy, R - 1, part, cut ? UI.foe : G.cast < 0 ? '#fff' : UI.text)
      LAIR.forEach((row, j) => [...row].forEach((ch, i) => {
        if (ch === '.') return
        g.fillStyle = INK[ch][+hot]
        for (const x of i ? [CX - i, CX + i] : [CX]) g.fillRect(x, CY + dy - LIFT + j, 1, 1)
      }))
      if (hot) note(g, TIP, 8, CY - R - 4, false, true, BOX)
    },
  }
}
