import { HEAL } from '../../data/enemies/heal'
import { PREY } from '../../data/enemies/enemies'
import type { Prey } from './prey'

export function heal(p: Prey, dt: number) {
  const top = PREY[p.kind].hp
  if (p.hp >= top) return void (p.mend = 0)
  if ((p.calm += dt) < HEAL.wait) return
  p.mend += top * HEAL.rate * dt
  const n = Math.floor(p.mend)
  p.mend -= n
  p.hp = Math.min(top, p.hp + n)
}
