import { PREY, type Kind } from '../../data/enemies/enemies'
import { GHOST } from '../../data/game/ghost'
import type { Prey } from './prey'

const ORDER = Object.keys(PREY) as Kind[]

export const top = (p: Prey) => PREY[p.kind].hp * (p.rare?.hp ?? 1)
export const seen = (p: Prey) => p.ghost ? Math.max(0, Math.min(1, (GHOST.life - p.ghost.left) / GHOST.show, p.ghost.left / GHOST.fade)) : 1

export function haunt(have: Set<Kind>, R = Math.random) {
  const two = [...have].sort((a, b) => ORDER.indexOf(b) - ORDER.indexOf(a)).slice(0, 2)
  return { kind: two[R() * two.length | 0], ghost: { left: GHOST.life } }
}
