import type { Ctx } from '../../core/screen/canvas'
import { GHOSTS, N, STAGES } from './sprites'

const at = (p: number) => Math.min(N - 1, Math.floor(p))

export const BLENDS: [name: string, say: string, mix: (o: Ctx, p: number) => void][] = [
  ['Cross-dissolve', 'each stage melts into the next', (o, p) => {
    const c = at(p), f = c < N - 1 ? p - c : 0
    o.globalAlpha = 1 - f
    o.drawImage(STAGES[c], 0, 0)
    o.globalCompositeOperation = 'lighter'
    o.globalAlpha = f
    if (f) o.drawImage(STAGES[c + 1], 0, 0)
    o.globalCompositeOperation = 'source-over'
    o.globalAlpha = 1
  }],
  ['Ghost trail', 'the last few stages linger as pale afterimages that fade', (o, p) => {
    const c = at(p)
    for (let k = Math.max(0, c - 4); k < c; k++) {
      o.globalAlpha = .5 * Math.max(0, 1 - (p - k - 1) / 4)
      o.drawImage(GHOSTS[k], 0, 0)
    }
    o.globalAlpha = 1
    o.drawImage(STAGES[c], 0, 0)
  }],
  ['Plain steps', 'no blend, one stage after the next, for comparison', (o, p) => o.drawImage(STAGES[at(p)], 0, 0)],
]
