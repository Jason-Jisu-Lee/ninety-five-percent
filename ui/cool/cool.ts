import { clamp } from '../../core/math/clamp'
import { own } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { LUNGE, WIND } from '../../data/dragonfly/fight'
import type { Stat } from '../../data/dragonfly/stats'
import { UI } from '../../data/look/palette'
import type { Sim } from '../../world/hunt/sim'
import { sweep } from '../parts/disc'
import { icon } from '../parts/icons'
import { box } from '../parts/panel'

const X = 13, Y = 39, SIZE = 13, STEP = 15
const LIST: [art: 'lunge' | 'wind', stat: Stat, left: (s: Sim) => number][] = [
  ['lunge', 'lunge', s => s.cool / LUNGE.cool],
  ['wind', 'wind', s => s.wind / WIND.cool],
]

export function cools(g: Ctx, sim: Sim) {
  LIST.filter(([, stat]) => own(stat)).forEach(([art, , left], i) => {
    const x = X + i * STEP, part = clamp(left(sim))
    box(g, x, Y, SIZE, SIZE, UI.line, UI.panel)
    icon(g, art, x + 2, Y + 2, part ? UI.dim : UI.text)
    if (part) sweep(g, x + 6, Y + 6, 5, 1, UI.text, 1 - part, false)
  })
}
