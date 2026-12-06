import { HEAL } from '../../data/enemies/heal'
import { top } from './ghost'
import type { Prey } from './prey'

export function heal(p: Prey, dt: number) {
  const most = top(p)
  if (p.hp >= most) return void (p.mend = 0)
  if ((p.calm += dt) < HEAL.wait) return
  p.mend += most * HEAL.rate * dt
  const n = Math.floor(p.mend)
  p.mend -= n
  p.hp = Math.min(most, p.hp + n)
}
