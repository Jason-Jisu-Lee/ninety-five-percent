import type { Ctx } from '../../core/screen/canvas'
import { NEWS as N } from '../../data/game/hints'
import { banner } from '../parts/banner'
import { brackets, pulse } from '../parts/brackets'
import { SLOTS } from '../shop/bar'

export function unlocked(g: Ctx, u: number) {
  brackets(g, SLOTS, pulse(u))
  banner(g, N.title, N.lines, u, N.hold, N.size)
}
