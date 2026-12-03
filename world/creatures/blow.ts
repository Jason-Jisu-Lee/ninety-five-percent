import { SWING } from '../../data/enemies/moves'

const HIT = SWING.hit
export const ease = (x: number) => (x = Math.min(1, Math.max(0, x))) * x * (3 - 2 * x)
const ramp = (u: number, a: number, b: number, c: number, d: number) => u < a || u > d ? 0 : u < b ? ease((u - a) / (b - a)) : u < c ? 1 : 1 - ease((u - c) / (d - c))
const lunge = (u: number, back: number, into: number) => u < .3 ? back * ease(u / .3) : u < HIT ? back - (back + into) * ease((u - .3) / (HIT - .3)) : u < .6 ? -into : -into * (1 - ease((u - .6) / .4))
const snap = (u: number) => u < HIT ? -ramp(u, 0, .28, .34, HIT + .02) : ramp(u, HIT - .06, HIT, .62, .85)

export function blow(attack: string, curl: number, u: number) {
  const rest = { tuck: 1, d: 0, w: 0, lift: 0, horn: 0 }
  if (u >= 1) return rest
  if (attack === 'sting') return { ...rest, tuck: 1 - (1 + curl) * ramp(u, 0, .3, .62, 1), d: lunge(u, 1, 2) }
  if (attack === 'clamp') return { ...rest, d: lunge(u, 1.5, 3), w: snap(u) }
  if (attack === 'slash') return { ...rest, d: lunge(u, 1, 2.5), w: snap(u) }
  if (attack === 'lift') return { ...rest, d: lunge(u, 0, 3), w: ramp(u, .05, .3, .62, .9), horn: 7 * ramp(u, HIT - .04, HIT + .06, .62, .95), lift: 1.5 * ramp(u, HIT, HIT + .1, .6, .95) }
  return { ...rest, d: lunge(u, 1.5, 2), w: ramp(u, .3, HIT, .6, .8) }
}
