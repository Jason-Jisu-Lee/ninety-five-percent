import { nice } from '../../core/math/nice'
import { PREY, type Kind } from '../../data/enemies/enemies'
import { GHOST } from '../../data/game/ghost'
import type { Prey } from './prey'

const ORDER = Object.keys(PREY) as Kind[]

export const top = (p: Prey) => p.ghost?.top ?? PREY[p.kind].hp
export const power = (p: Prey) => p.ghost?.hit ?? PREY[p.kind].power
export const seen = (p: Prey) => p.ghost ? Math.max(0, Math.min(1, (GHOST.life - p.ghost.left) / GHOST.show, p.ghost.left / GHOST.fade)) : 1

export function haunt(have: Set<Kind>, R = Math.random) {
  const two = [...have].sort((a, b) => ORDER.indexOf(b) - ORDER.indexOf(a)).slice(0, 2), kind = two[R() * two.length | 0], k = PREY[kind], up = 1 + GHOST.low + R() * (GHOST.high - GHOST.low)
  return { kind, ghost: { top: nice(k.hp * up), hit: k.power ? nice(k.power * up) : 0, left: GHOST.life } }
}
