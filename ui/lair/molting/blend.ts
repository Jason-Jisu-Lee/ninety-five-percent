import type { Ctx } from '../../../core/screen/canvas'
import { COUNT, stage } from './stages'

const FADE = [.6, .4, .2]

export function trail(o: Ctx, f: number) {
  const s = Math.floor(f * (COUNT - 1)), c = Math.min(COUNT - 1, s)
  for (let j = 3; j > 0; j--) {
    const k = c - j, age = s - k
    if (k < 0 || age > 3) continue
    o.globalAlpha = FADE[age - 1]
    o.drawImage(stage(k)[1], 0, age)
  }
  o.globalAlpha = 1
  o.drawImage(stage(c)[0], 0, 0)
}
