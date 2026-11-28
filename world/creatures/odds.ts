import { rng } from '../../core/math/rng'
import { PREY, type Kind } from '../../data/enemies/enemies'
import { FIGHT } from '../../data/dragonfly/fight'

const memo = new Map<string, number>()

export function odds(kind: Kind, power: number, health: number, armor: number, pace: number) {
  const k = PREY[kind], hit = k.power - armor, key = [kind, power, health, armor, pace].join('/'), [lo, hi] = FIGHT.jitter
  if (hit <= 0) return 1
  if (memo.has(key)) return memo.get(key)!
  const R = rng(95), kill = Math.ceil(k.hp / power) * FIGHT.bite / pace, blows = Math.ceil(health / hit)
  let wins = 0
  if (k.sting) wins = blows > 1 || k.hp - Math.ceil((k.hp - k.sting) / power) * power <= 0 ? FIGHT.trials : 0
  else for (let i = 0; i < FIGHT.trials; i++) {
    let t = 0
    for (let n = 0; n < blows; n++) t += k.strike * (lo + R() * (hi - lo))
    if (t >= kill) wins++
  }
  const win = 1 - (k.odds || 1) * (1 - wins / FIGHT.trials)
  memo.set(key, win)
  return win
}
