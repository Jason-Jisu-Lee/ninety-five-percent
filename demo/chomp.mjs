import { SR } from '../audio/chip/tables.mjs'

const hit = (t, rise, fall) => t < 0 ? 0 : Math.min(1, t / rise) * Math.exp(-t / fall)
const make = (len, f) => Float32Array.from({ length: len * SR }, (_, i) => f(i / SR) * Math.min(1, i / 24, (len - i / SR) / .004))
const rng = (seed = 3370493291) => () => (seed = seed * 1664525 + 1013904223 >>> 0) / 2 ** 32
const svf = q => {
  let lo = 0, bp = 0
  return (x, hz, f = 2 * Math.sin(Math.PI * hz / SR)) => (bp += f * (x - lo - q * bp), lo += f * bp, bp)
}

export function crunch() {
  const r = rng(), band = svf(.9), tone = svf(.9), body = svf(1)
  let e = 0, hz = 0
  return make(.12, t => {
    if (!t || r() < 700 * Math.exp(-t / .03) / SR) e = .5 + .5 * r(), hz = 1100 + 2400 * r()
    const n = (2 * r() - 1) * (e *= .995) * Math.exp(-t / .045)
    return tone(band(n, hz), hz) + .4 * body(n, 800)
  })
}

export function snap() {
  const r = rng(), air = svf(.5), a = svf(.03), b = svf(.04), c = svf(.1), crack = svf(.7)
  return make(.09, t => {
    const n = 2 * r() - 1, u = t - .028, x = u < 0 ? 0 : n * Math.exp(-u / .0005)
    return .7 * air(n, 1200 + 2800 * Math.min(1, t / .028)) * (u < 0 ? (t / .028) ** 2 : Math.exp(-u / .002)) + a(x, 2300) + .7 * b(x, 3700) + .8 * c(x, 1100) + 1.4 * crack(n, 2600) * (hit(u - .008, .0003, .005) + .6 * hit(u - .02, .0003, .004))
  })
}

export function chomp() {
  const r = rng(), ch = svf(.9), f1 = svf(.15), f2 = svf(.2)
  return make(.16, t => {
    const n = 2 * r() - 1, u = Math.min(1, t / .12)
    return ch(n, 4800) * hit(t, .001, .014) + (f1(n, 800 - 400 * u) + .6 * f2(n, 1400 - 500 * u)) * hit(t - .012, .01, .06) * Math.max(0, Math.min(1, (.135 - t) / .012))
  })
}

export function squelch() {
  const r = rng(), a = svf(.2), b = svf(.35)
  return make(.14, t => {
    const n = 2 * r() - 1, s = Math.exp(-t / .025)
    return (a(n, 380 + 3800 * s) + .6 * b(n, 450 + 1600 * s)) * hit(t, .004, .035)
  })
}

export function double() {
  const r = rng(), a = svf(.5), b = svf(.8)
  return make(.2, t => {
    const late = t >= .09, u = late ? t - .09 : t, k = late ? .8 : 1, n = 2 * r() - 1
    return (late ? .7 : 1) * (a(n, k * (700 + 1300 * Math.exp(-u / .01))) * hit(u, .001, .016) + .4 * b(n, 3200 * k) * hit(u, .0002, .003))
  })
}

export function tear() {
  const r = rng(), a = svf(.45)
  let e = 0
  return make(.2, t => {
    if (r() < 450 / SR) e = .3 + .7 * r()
    return a((2 * r() - 1) * (e *= .993), 900 + 2200 * Math.min(1, t / .15)) * hit(t, .02, .07)
  })
}
