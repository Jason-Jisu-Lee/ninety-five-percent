import { SR, TAU } from '../chip/tables.mjs'

const LEN = .49, Q = 2.2

export function fall() {
  let seed = 29, lo = 0, bp = 0, lo2 = 0, bp2 = 0, ph = 0
  return Float32Array.from({ length: LEN * SR }, (_, i) => {
    const t = i / SR, u = t / LEN, f = 2 * Math.sin(Math.PI * (1700 - 800 * u) / SR), hp = (seed = seed * 1664525 + 1013904223 >>> 0) / 2 ** 31 - 1 - lo - bp / Q
    bp += f * hp
    lo += f * bp
    const hp2 = bp / Q - lo2 - bp2 / Q
    bp2 += f * hp2
    lo2 += f * bp2
    ph += (46 - 39 * u) / SR
    return bp2 * (1 - .85 * u) * (.12 + .88 * (.5 + .5 * Math.sin(TAU * ph)) ** 4) * Math.min(1, (LEN - t) / .008)
  })
}
