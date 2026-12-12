import { SR } from '../chip/tables.mjs'

const make = (len, f) => Float32Array.from({ length: len * SR }, (_, i) => f(i / SR) * Math.min(1, i / 24, (len - i / SR) / .004))
const svf = q => {
  let lo = 0, bp = 0
  return (x, hz, f = 2 * Math.sin(Math.PI * hz / SR)) => (bp += f * (x - lo - q * bp), lo += f * bp, bp)
}

export function crunch() {
  let seed = 3370493291, e = 0, hz = 0
  const r = () => (seed = seed * 1664525 + 1013904223 >>> 0) / 2 ** 32, band = svf(.9), tone = svf(.9), body = svf(1)
  return make(.12, t => {
    if (!t || r() < 700 * Math.exp(-t / .03) / SR) e = .5 + .5 * r(), hz = 1100 + 2400 * r()
    const n = (2 * r() - 1) * (e *= .995) * Math.exp(-t / .045)
    return tone(band(n, hz), hz) + .4 * body(n, 800)
  })
}
