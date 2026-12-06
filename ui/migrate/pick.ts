import { sound } from '../../audio/player/sound'
import { deal, picks } from '../../core/save/migrate'
import type { Ctx } from '../../core/screen/canvas'
import type { Bonus } from '../../data/game/migrate'
import { DUSK } from '../../data/game/map'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { panel } from '../parts/panel'
import { side } from '../parts/side'
import { text } from '../text/text'
import { RISE } from '../wild/card'

const CW = 120, CH = 64, GAP = 12, Y = H - CH >> 1, TY = CH / 2 + 4, WAIT = DUSK * 1000, GUARD = 300

export function migratePick(after: () => void) {
  let cards: Bonus[] = [], sel = -1, since = 0
  const age = () => performance.now() - since - WAIT
  const left = (i: number) => (W - cards.length * (CW + GAP) + GAP >> 1) + i * (CW + GAP)
  const at = (x: number, y: number) => age() >= 0 && y >= Y - RISE && y < Y + CH ? cards.findIndex((_, i) => x >= left(i) && x < left(i) + CW) : -1
  const light = (i: number) => {
    if (i >= 0 && i !== sel) sound('tap')
    return (sel = i) >= 0
  }
  const pick = (i: number) => {
    if (!cards[i] || age() < GUARD) return
    sound('buy')
    picks.push(cards[i])
    cards = []
    after()
  }
  return {
    shown: () => cards.length > 0,
    open() {
      ;[cards, sel, since] = [deal(), -1, performance.now()]
    },
    hover: (x: number, y: number) => light(at(x, y)),
    click: (x: number, y: number) => pick(at(x, y)),
    key(k: string) {
      const d = side(k)
      if (d && age() >= 0) light(sel < 0 ? d > 0 ? 0 : cards.length - 1 : (sel + d + cards.length) % cards.length)
      else if (k === 'Enter' || k === ' ') pick(sel)
      return true
    },
    draw(g: Ctx) {
      if (age() >= 0) cards.forEach((b, i) => {
        const x = left(i), y = Y - +(i === sel) * RISE
        panel(g, x, y, CW, CH, i === sel ? UI.text : UI.gold, UI.night)
        text(g, b.name, x + CW / 2, y + TY, UI.gold, 'c')
      })
    },
  }
}
