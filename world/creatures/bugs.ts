import { FOREST as C } from '../../data/look/palette'
import { INK, line, oval, pair, type Dot } from './strokes'

export const BUGS: Record<string, (dot: Dot, f: number, t: number) => void> = {
  whitebutterfly(dot, f) {
    if (f) pair(s => {
      oval(dot, 1.6, s * (.6 + 4 * f), 2.8, 4 * f, (a, c) => a > 2.6 && Math.abs(c) > 4.5 * f ? INK : C.white, true)
      oval(dot, -2, s * (.6 + 3 * f), 2.2, 3 * f, '#e2dcc6', true)
    })
    line(dot, -3, 0, 3, 0, INK)
  },
  junebeetle(dot, f) {
    if (f > .35) pair(s => oval(dot, -1, s * (2.5 + 3.5 * f), 2, 3.5 * f, C.husk, true))
    oval(dot, -.5, 0, 4, 3, C.t0)
    line(dot, -4, 0, 2, 0, C.t1)
    oval(dot, 3.6, 0, 1.2, 1.8, C.t2)
    pair(s => line(dot, -2, s * 1.6, 1, s * 1.6, '#a5774e'))
  },
}
