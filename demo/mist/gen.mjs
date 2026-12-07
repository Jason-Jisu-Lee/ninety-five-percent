import { writeFileSync } from 'node:fs'
import { SR, TAU } from '../../audio/chip/tables.mjs'
import { wav } from '../../audio/chip/wav.mjs'

const PENT = [0, 2, 4, 7, 9], PARTS = [[1, 1, 1], [2.76, .45, .5], [5.4, .2, .25]]
const hz = n => 440 * 2 ** ((84 + 12 * Math.floor(n / 5) + PENT[n % 5] - 69) / 12)
const rng = seed => () => (seed = seed * 1664525 + 1013904223 >>> 0) / 2 ** 32

function bell(out, at, f, loud, ring) {
  for (let i = 0, s = at * SR | 0, n = Math.min(out.length - s, ring * 7 * SR | 0); i < n; i++) {
    const t = i / SR
    for (const [ratio, gain, fade] of PARTS) if (f * ratio < 20000) out[s + i] += loud * gain * Math.min(1, t / .002) * Math.sin(TAU * f * ratio * t) * Math.exp(-t / (ring * fade))
  }
}

function echo(out, gap, back) {
  for (let i = gap * SR | 0, d = i; i < out.length; i++) out[i] += out[i - d] * back
  return out
}

const make = (len, notes, gap = .11, back = .3) => {
  const out = new Float32Array(len * SR)
  for (const [at, n, loud, ring] of notes) bell(out, at, hz(n), loud, ring)
  return echo(out, gap, back)
}

const r = rng(5)
let step = 11
const SOUNDS = [
  make(1.1, Array.from({ length: 14 }, (_, i) => [i * .035, step = Math.max(7, Math.min(14, step + (r() * 5 | 0) - 2)), .5 * (1 - i / 20), .09])),
  make(1.2, Array.from({ length: 8 }, (_, i) => [i * .045, 3 + i, .45, i === 7 ? .4 : .12])),
  make(1.3, Array.from({ length: 10 }, (_, i) => [i * .04 + i * i * .004, 14 - i, .5 * (1 - i / 14), .15])),
  (() => {
    const out = make(1.2, [7, 9, 10, 12, 13, 14].map((n, i) => [.16 + i * .018, n, .4, .25]))
    for (let i = 0, n = .16 * SR, ph = 0; i < n; i++) out[i] += .25 * Math.sin(Math.PI * i / n) * Math.sin(ph += TAU * (1200 + 3600 * (i / n) ** 2) / SR)
    return out
  })(),
  make(1.6, [9, 6, 11, 7, 10].map((n, i) => [i * .095, n, .45, .4]), .17, .25),
  make(.8, [[0, 10, .35, .05], [.05, 12, .4, .08], [.1, 14, .5, .3]], .09, .25),
]

SOUNDS.forEach((s, i) => writeFileSync(new URL(`${i + 1}.wav`, import.meta.url), wav([s], .5 / s.reduce((a, v) => Math.max(a, Math.abs(v)), 0))))
console.log(SOUNDS.length, 'sounds')
