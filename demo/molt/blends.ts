import type { Ctx } from '../../core/screen/canvas'
import { GHOSTS, N, STAGES } from './sprites'

const FADE = [.6, .4, .2]

function trail(n: number) {
  const pick = Array.from({ length: n }, (_, k) => Math.round(k * (N - 1) / (n - 1)))
  return (o: Ctx, f: number) => {
    const s = Math.floor(f * (n - 1)), c = Math.min(n - 1, s)
    for (let j = 3; j > 0; j--) {
      const k = c - j, age = s - k
      if (k < 0 || age > 3) continue
      o.globalAlpha = FADE[age - 1]
      o.drawImage(GHOSTS[pick[k]], 0, age)
    }
    o.globalAlpha = 1
    o.drawImage(STAGES[pick[c]], 0, 0)
  }
}

export const BLENDS = [40, 28, 20].map(n => [n, trail(n)] as const)
