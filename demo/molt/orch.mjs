import { biquad, INST, SR } from '../../audio/band/engine.mjs'

const TAU = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x))
let seed = 1
const rnd = () => (seed = seed * 1664525 + 1013904223 >>> 0) / 4294967296, wn = () => rnd() * 2 - 1
export const reseed = s => void (seed = s)
const drifter = step => {
  let d = 0
  return () => d += wn() * step - d * .0004
}
const line = (pts, t) => {
  let i = 0
  while (i < pts.length && t >= pts[i][0]) i++
  if (!i || i === pts.length) return pts[Math.max(0, i - 1)][1]
  const [t0, a0] = pts[i - 1], [t1, a1] = pts[i]
  return a0 + (a1 - a0) * (.5 - .5 * Math.cos(Math.PI * (t - t0) / (t1 - t0)))
}

function sing(out, at, f, K, spec, env, pitch, g) {
  const a = new Float64Array(K + 1)
  let ph = rnd() * TAU
  for (let i = at; i < out.length; i++) {
    const t = (i - at) / SR, e = env(t)
    if (!((i - at) & 31)) {
      spec(a, e)
      let norm = 0
      for (let k = 1; k <= K; k++) norm += a[k] * a[k]
      norm = 1 / Math.sqrt(norm || 1)
      for (let k = 1; k <= K; k++) a[k] *= norm
    }
    ph += TAU * f * pitch(t) / SR
    const c2 = 2 * Math.cos(ph)
    let s0 = 0, s1 = Math.sin(ph), sum = 0
    for (let k = 1; k <= K; k++) {
      sum += a[k] * s1
      const s2 = c2 * s1 - s0
      s0 = s1
      s1 = s2
    }
    out[i] += g * e * sum
  }
}

const shape = (t, dur, { att = .05, rel = .2 }) => (t < att ? Math.sin(Math.PI / 2 * t / att) ** 2 : 1) * (t > dur ? Math.exp(-(t - dur) / rel) : 1)

function ensemble(len, n, play) {
  const out = new Float32Array(len), pw = new Float32Array(len), one = new Float32Array(len), a = Math.exp(-1 / (.03 * SR))
  for (let p = 0; p < n; p++) {
    one.fill(0)
    play(p, one)
    for (let i = 0; i < len; i++) out[i] += one[i], pw[i] += one[i] * one[i]
  }
  const sq = out.map(x => x * x)
  for (const b of [pw, sq]) {
    for (let i = 1; i < len; i++) b[i] = a * b[i - 1] + (1 - a) * b[i]
    for (let i = len - 2; i >= 0; i--) b[i] = a * b[i + 1] + (1 - a) * b[i]
  }
  for (let i = 0; i < len; i++) out[i] *= Math.min(2, Math.max(.5, Math.sqrt((pw[i] + 1e-12) / (sq[i] + 1e-12))))
  return out
}

function brass({ f, vel, dur }, o) {
  const { players = 3, cents = 5, lo = 300, hi = 2400, tilt = .25, rel = .2, vib = 0, scoop = .01, buzz = .1 } = o
  const len = Math.ceil((dur + rel * 6 + .05) * SR), K = Math.max(1, Math.min(56, Math.floor(10000 / f)))
  const out = ensemble(len, players, (p, buf) => {
    const det = 2 ** ((rnd() - .5) * 2 * cents / 1200), at = Math.floor(rnd() * .014 * SR), vr = 4.6 + rnd() * .9, vo = rnd() * TAU, g = (.8 + .4 * rnd()) / Math.sqrt(players), wander = drifter(.00005)
    sing(buf, at, f, K, (a, e) => {
      const s = e / Math.max(.2, vel), fc = lo + hi * s ** 1.5 * vel ** 1.3, slope = tilt + .5 * (1 - s * vel)
      for (let k = 1; k <= K; k++) a[k] = k ** -slope / (1 + (k * f / fc) ** 3)
    }, t => vel * shape(t, dur, o), t => det * (1 + wander()) * (1 - scoop * Math.exp(-t / .04)) * (1 + vib * clamp((t - .3) / .4) * Math.sin(TAU * vr * t + vo)), g)
  })
  const bp = biquad('bp', Math.min(3500, f * 5), 1.1), air = biquad('bp', 1800, .8)
  for (let i = 0; i < out.length; i++) {
    const t = i / SR
    out[i] += buzz * vel * vel * bp(wn()) * Math.exp(-t / .025) + .012 * vel * air(wn()) * shape(t, dur, o)
  }
  return out
}

function strings({ f, vel, dur }, o) {
  const { players = 7, cents = 7, rel = .35, lo = 1000, hi = 3600, vib = .0035, bow = .03 } = o
  const len = Math.ceil((dur + rel * 6 + .05) * SR), K = Math.max(1, Math.min(56, Math.floor(11000 / f)))
  return ensemble(len, players, (p, out) => {
    const det = 2 ** ((rnd() - .5) * 2 * cents / 1200), at = Math.floor(rnd() * .025 * SR), vr = 5 + rnd() * 1.4, vo = rnd() * TAU, g = (.8 + .4 * rnd()) / Math.sqrt(players)
    const own = new Float32Array(len), h = j => (Math.sin((p + 1) * 12.9898 + j * 78.233) * 43758.5453 % 1 + 1) % 1, body = [[380, 700], [900, 1500], [2100, 3400]].map(([a, b], j) => biquad('pk', a + h(j) * (b - a), 3 + 2 * h(j + 3), 4 + 3 * h(j + 6)))
    const env = t => vel * shape(t, dur, o), wander = drifter(.00006)
    sing(own, at, f, K, (a, e) => {
      const fc = lo + hi * e
      for (let k = 1; k <= K; k++) a[k] = 1 / k / (1 + (k * f / fc) ** 2.5)
    }, env, t => det * (1 + wander()) * (1 - .006 * Math.exp(-t / .05)) * (1 + vib * clamp((t - .12) / .3) * Math.sin(TAU * vr * t + vo)), g)
    const hiss = biquad('bp', 3200 + 800 * rnd(), 1.2)
    for (let i = at; i < len; i++) {
      const t = (i - at) / SR
      out[i] += body.reduce((x, b) => b(x), own[i]) + (bow + .12 * Math.exp(-t / .03)) * g * hiss(wn()) * env(t)
    }
  })
}

const VOWEL = {
  a: [[[600, 60, 0], [1040, 70, -7], [2250, 110, -9], [2450, 120, -9], [2750, 130, -20]], [[650, 80, 0], [1080, 90, -6], [2650, 120, -7], [2900, 130, -8], [3250, 140, -22]],
    [[800, 80, 0], [1150, 90, -4], [2800, 120, -20], [3500, 130, -36], [4950, 140, -60]], [[800, 80, 0], [1150, 90, -6], [2900, 120, -32], [3900, 130, -20], [4950, 140, -50]]],
  o: [[[400, 40, 0], [750, 80, -11], [2400, 100, -21], [2600, 120, -20], [2900, 120, -40]], [[400, 40, 0], [800, 80, -10], [2600, 100, -12], [2800, 120, -12], [3000, 120, -26]],
    [[450, 70, 0], [800, 80, -9], [2830, 100, -16], [3500, 130, -28], [4950, 135, -55]], [[450, 70, 0], [800, 80, -11], [2830, 100, -22], [3800, 130, -22], [4950, 135, -50]]],
}

function choir({ f, vel, dur }, o) {
  const { singers = 8, cents = 9, rel = .4, vowel = 'a', breath = .04 } = o
  const len = Math.ceil((dur + rel * 6 + .05) * SR), dry = new Float32Array(len), K = Math.max(1, Math.min(60, Math.floor(6500 / f)))
  const env = t => vel * shape(t, dur, o), form = VOWEL[vowel][f < 165 ? 0 : f < 260 ? 1 : f < 400 ? 2 : 3]
  return ensemble(len, singers, (s, out) => {
    const det = 2 ** ((rnd() - .5) * 2 * cents / 1200), at = Math.floor(rnd() * .04 * SR), vr = 4.8 + rnd(), vo = rnd() * TAU, g = (.8 + .4 * rnd()) / Math.sqrt(singers)
    const bank = form.map(([F, B, db]) => [biquad('bp', F, F / (B * 1.6)), 10 ** (db / 20)])
    let drift = 0
    dry.fill(0)
    sing(dry, at, f, K, a => {
      for (let k = 1; k <= K; k++) a[k] = k ** -1.15
    }, env, t => det * (1 + (drift += (wn() * .00004 - drift * .0005)) + .007 * clamp((t - .2) / .4) * Math.sin(TAU * vr * t + vo)), g)
    for (let i = 0; i < len; i++) {
      const x = dry[i] + breath * g * wn() * env(i / SR)
      out[i] = bank.reduce((y, [bp, gain]) => y + gain * bp(x), 0) * 2.2 + .04 * x
    }
  })
}

function reed({ f, vel, dur }, o) {
  const { odd = 0, tilt = .8, lo = 500, hi = 1800, rel = .15, vib = .003, breath = .02, forms = [] } = o
  const len = Math.ceil((dur + rel * 6 + .05) * SR), out = new Float32Array(len), K = Math.max(1, Math.min(40, Math.floor(9000 / f))), wander = drifter(.00004), vr = 4.8 + rnd() * .6
  sing(out, 0, f, K, (a, e) => {
    const fc = lo + hi * e
    for (let k = 1; k <= K; k++) a[k] = (k % 2 ? 1 : 1 - odd) * k ** -tilt / (1 + (k * f / fc) ** 3)
  }, t => vel * shape(t, dur, o), t => (1 + wander()) * (1 - .008 * Math.exp(-t / .03)) * (1 + vib * clamp((t - .25) / .4) * Math.sin(TAU * vr * t)), 1)
  const peaks = forms.map(([F, Q, db]) => biquad('pk', F, Q, db)), air = biquad('bp', Math.min(f * 3, 4000), 1)
  for (let i = 0; i < len; i++) out[i] = peaks.reduce((x, b) => b(x), out[i]) + breath * vel * air(wn()) * shape(i / SR, dur, o)
  return out
}

const shaped = fn => (n, o = {}) => {
  const b = fn(n, o)
  if (o.env) for (let i = 0; i < b.length; i++) b[i] *= line(o.env, i / SR)
  return b
}

export const ORCH = Object.fromEntries(Object.entries({
  horn: (n, o) => brass(n, { players: 4, lo: 220, hi: 1700, tilt: .35, att: .06, scoop: .008, buzz: .05, ...o }),
  trombone: (n, o) => brass(n, { players: 3, lo: 260, hi: 2200, tilt: .2, att: .045, scoop: .012, ...o }),
  strings, choir,
  harp: (n, o) => INST.guitar(n, { sustain: 4, bright: .55, ring: .5, pos: .36, ...o }),
  pizz: (n, o) => INST.guitar(n, { sustain: .7, bright: .22, ring: 0, pos: .3, ...o }),
  englishHorn: (n, o) => reed(n, { tilt: .7, lo: 450, hi: 1500, att: .08, rel: .15, vib: .0035, breath: .02, forms: [[1000, 1.4, 6], [2300, 2, 1], [3400, 2, -8]], ...o }),
  bassClarinet: (n, o) => reed(n, { odd: .8, tilt: .9, lo: 300, hi: 1100, att: .07, rel: .2, vib: .0008, breath: .03, forms: [[650, 1, 3], [1600, 2, -4]], ...o }),
}).map(([k, fn]) => [k, shaped(fn)]))
