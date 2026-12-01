import { PREY, type Kind } from '../../data/enemies/enemies'
import { MIST } from '../../data/game/mist'
import { H, W } from '../../data/look/screen'
import { place } from '../place/place'

export type Prey = { kind: Kind; x: number; y: number; h: number; ang: number; hp: number; mend: number; calm: number; fights: boolean; struck: boolean; wings: boolean; gold: boolean; flash: number; seed: number; age: number; gx: number; gy: number; wait: number; fear: number; tired: number; free: number; bleed: number; vx: number; vy: number; stray?: boolean; lure?: number[]; spare?: boolean; leave?: number }

const R = Math.random

export function errand(p: Prey) {
  if (p.lure) {
    const a = R() * 6.283, d = MIST.reach * .8 * Math.sqrt(R())
    return void ([p.gx, p.gy] = [p.lure[0] + Math.cos(a) * d, p.lure[1] + Math.sin(a) * d * .6])
  }
  const k = PREY[p.kind], zone = p.stray ? 'cross' : k.zone, r = k.land ? 2 : zone === 'swarm' ? 0 : 13, { swarms, flowers, sites, rafts, wet } = place()
  if (zone === 'water' && !(k.land && rafts.length)) do [p.gx, p.gy] = [20 + R() * (W - 40), 30 + R() * (H - 50)]; while (!wet(p.gx, p.gy, 8))
  else if (zone === 'cross') [p.gx, p.gy] = [40 + R() * (W - 80), 50 + R() * (H - 80)]
  else {
    const list = zone === 'swarm' ? swarms : zone === 'flowers' ? flowers : zone === 'water' ? rafts : sites, [x, y] = list[R() * list.length | 0] ?? [W / 2, H / 2]
    p.gx = x + (R() - .5) * 2 * r
    p.gy = y + (R() - .5) * 2 * r
  }
}
