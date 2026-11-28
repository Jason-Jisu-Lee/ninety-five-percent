import { own } from '../../core/save/save'
import { FLY, STAMINA } from '../../data/dragonfly/flight'
import type { Perch } from '../place/kit'
import type { Sim } from './sim'

export function perch(s: Sim, r: Perch, dt: number) {
  const { fly } = s
  if (!fly.perched && s.gap(r) < 3) Object.assign(fly, { perched: true, speed: 0, x: r.x, y: r.y, base: r.h })
  if (!fly.perched) return fly.seek(r.x, r.y, fly.top() * FLY.cruise * (s.stamina > 0 ? 1 : STAMINA.spent), dt, r.h)
  s.stamina = Math.min(100, s.stamina + STAMINA.regen * own('rest') * dt)
  if (s.stamina >= STAMINA.wake) s.leave()
}
