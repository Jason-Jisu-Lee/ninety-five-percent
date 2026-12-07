import { writeFileSync } from 'node:fs'
import { SR } from '../../audio/chip/tables.mjs'
import { wav } from '../../audio/chip/wav.mjs'

const pole = hz => 1 - Math.exp(-2 * Math.PI * hz / SR)
const rng = seed => () => (seed = seed * 1664525 + 1013904223 >>> 0) / 2 ** 32

function hiss(len, low, high, loud, seed = 7) {
  const r = rng(seed), a = pole(low), b = pole(high)
  let lp = 0, out = 0
  return Float32Array.from({ length: len * SR }, (_, i) => {
    const x = r() * 2 - 1, t = i / SR
    lp += a * (x - lp)
    out += b * (x - lp - out)
    return out * loud(t, t / len)
  })
}

function grains(len, low, high, hits, seed = 3) {
  const out = hiss(len, low, high, () => 0, seed), r = rng(seed + 1), a = pole(low), b = pole(high)
  for (const [at, loud, fade] of hits) {
    let lp = 0, y = 0
    for (let i = 0, n = fade * 6 * SR, s = at * SR | 0; i < n && s + i < out.length; i++) {
      const x = r() * 2 - 1
      lp += a * (x - lp)
      y += b * (x - lp - y)
      out[s + i] += y * loud * Math.exp(-i / (fade * SR))
    }
  }
  return out
}

const puff = (at, rise, fall) => t => t < at ? 0 : Math.min(1, (t - at) / rise) * Math.exp(-(t - at) / fall)
const mix = (...all) => Float32Array.from({ length: Math.max(...all.map(a => a.length)) }, (_, i) => all.reduce((s, a) => s + (a[i] ?? 0), 0))
const scatter = (n, from, span, bend, seed, loud = 1) => { const r = rng(seed); return Array.from({ length: n }, () => { const u = r() ** bend; return [from + span * u, loud * (.3 + .7 * r()) * (1 - .6 * u), .002 + .004 * r()] }) }

const SOUNDS = [
  hiss(.32, 3000, 10000, t => Math.min(1, t / .005) * (t < .06 ? 1 : Math.exp(-(t - .06) / .05))),
  hiss(.34, 2500, 9000, t => puff(0, .004, .03)(t) + puff(.14, .004, .035)(t)),
  grains(.6, 4000, 12000, scatter(42, 0, .5, 1.5, 11)),
  grains(.5, 3500, 11000, [0, .13, .26].flatMap((at, i) => scatter(12, at, .06, 1, 20 + i))),
  hiss(.7, 2000, 7000, (t, u) => Math.sin(Math.PI * Math.min(1, u * 2) / 2) ** 2 * (u < .5 ? 1 : Math.cos(Math.PI * (u - .5)) ** 2) * (.8 + .2 * Math.sin(t * 90))),
  mix(hiss(.9, 3000, 9000, t => Math.min(1, t / .006) * (t < .05 ? 1 : Math.exp(-(t - .05) / .06))), grains(.9, 4500, 12000, scatter(18, .2, .6, 1.3, 31, 1.6))),
]

SOUNDS.forEach((s, i) => writeFileSync(new URL(`${i + 1}.wav`, import.meta.url), wav([s], .5 / s.reduce((a, v) => Math.max(a, Math.abs(v)), 0))))
console.log(SOUNDS.length, 'sounds')
