import { clamp } from '../../core/math/clamp'
import { own } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { DART, WIND } from '../../data/dragonfly/fight'
import type { Stat } from '../../data/dragonfly/stats'
import { UI } from '../../data/look/palette'
import type { Sim } from '../../world/hunt/sim'
import { badge } from '../parts/badge'
import { sweep } from '../parts/disc'
import { note } from '../parts/note'
import { box } from '../parts/panel'
import { width } from '../text/text'

const Y = 7, SIZE = 17, STEP = 19, ROOM = width('+99') + 10
const LIST: [name: string, stat: Stat, left: (s: Sim) => number][] = [
  ['Dart', 'dart', s => s.cool / DART.cool],
  ['Second Wind', 'wind', s => s.wind / WIND.cool],
]

export function cools() {
  let x0 = -99, over = -1
  const owned = () => LIST.filter(([, stat]) => own(stat))
  return {
    hover(x: number, y: number) {
      const i = Math.floor((x - x0) / STEP)
      over = y >= Y && y < Y + SIZE && i >= 0 && i < owned().length && x - x0 - i * STEP < SIZE ? i : -1
      return false
    },
    click: () => false,
    on: () => over >= 0,
    draw(g: Ctx, sim: Sim, edge: number) {
      x0 = edge + ROOM
      owned().forEach(([name, , left], i) => {
        const x = x0 + i * STEP, part = clamp(left(sim))
        box(g, x, Y, SIZE, SIZE, UI.line, UI.panel)
        g.globalAlpha = part ? .45 : 1
        badge(g, name, x + 2, Y + 2)
        g.globalAlpha = 1
        if (part) sweep(g, x + 8, Y + 8, 7, 1, UI.text, 1 - part, false)
      })
    },
    tip(g: Ctx) {
      const it = owned()[over]
      if (it) note(g, [it[0]], x0 + over * STEP, Y + SIZE + 3)
    },
  }
}
