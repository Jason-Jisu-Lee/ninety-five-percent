import { biquad, SR } from '../../audio/band/engine.mjs'

const TAU = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x))
let seed = 1
const rnd = () => (seed = seed * 1664525 + 1013904223 >>> 0) / 4294967296, wn = () => rnd() * 2 - 1
export const reseed = s => void (seed = s)
const drifter = step => {
  let d = 0
  return () => d += wn() * step - d * .0004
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

const shape = (t, dur, { att = .05, sfz = 0, swell = 0, from = 1, rel = .2 }) => (t < att ? Math.sin(Math.PI / 2 * t / att) ** 2 : 1 - sfz + sfz * Math.exp(-(t - att) / .22))
  * (from < 1 ? from + (1 - from) * clamp(t / dur) ** 2 : 1) * (1 + swell * clamp(t / dur)) * (t > dur ? Math.exp(-(t - dur) / rel) : 1)

function brass({ f, vel, dur }, o) {
  const { players = 3, cents = 5, lo = 300, hi = 2400, tilt = .25, rel = .2, vib = 0, scoop = .01, buzz = .1 } = o
  const len = Math.ceil((dur + rel * 6 + .05) * SR), out = new Float32Array(len), K = Math.max(1, Math.min(56, Math.floor(10000 / f)))
  for (let p = 0; p < players; p++) {
    const det = 2 ** ((rnd() - .5) * 2 * cents / 1200), at = Math.floor(rnd() * .014 * SR), vr = 4.6 + rnd() * .9, vo = rnd() * TAU, g = (.8 + .4 * rnd()) / Math.sqrt(players), wander = drifter(.00005)
    sing(out, at, f, K, (a, e) => {
      const s = e / Math.max(.2, vel), fc = lo + hi * s ** 1.5 * vel ** 1.3, slope = tilt + .5 * (1 - s * vel)
      for (let k = 1; k <= K; k++) a[k] = k ** -slope / (1 + (k * f / fc) ** 3)
    }, t => vel * shape(t, dur, o), t => det * (1 + wander()) * (1 - scoop * Math.exp(-t / .04)) * (1 + vib * clamp((t - .3) / .4) * Math.sin(TAU * vr * t + vo)), g)
  }
  const bp = biquad('bp', Math.min(3500, f * 5), 1.1), air = biquad('bp', 1800, .8)
  for (let i = 0; i < out.length; i++) {
    const t = i / SR
    out[i] += buzz * vel * vel * bp(wn()) * Math.exp(-t / .025) + .012 * vel * air(wn()) * shape(t, dur, o)
  }
  return out
}

function strings({ f, vel, dur }, o) {
  const { players = 7, cents = 7, rel = .35, trem = 0, lo = 1000, hi = 3600, vib = .0035, bow = .03 } = o
  const len = Math.ceil((dur + rel * 6 + .05) * SR), out = new Float32Array(len), K = Math.max(1, Math.min(56, Math.floor(11000 / f)))
  for (let p = 0; p < players; p++) {
    const det = 2 ** ((rnd() - .5) * 2 * cents / 1200), at = Math.floor(rnd() * .025 * SR), vr = 5 + rnd() * 1.4, vo = rnd() * TAU, g = (.8 + .4 * rnd()) / Math.sqrt(players)
    const own = new Float32Array(len), body = [[380, 700], [900, 1500], [2100, 3400]].map(([a, b]) => biquad('pk', a + rnd() * (b - a), 3 + 2 * rnd(), 4 + 3 * rnd()))
    const E = new Float32Array(len - at + 1)
    for (let i = 0, next = rnd() * .05, last = -1; i < E.length; i++) {
      const t = i / SR
      while (trem && t >= next) last = next, next += 1 / (trem * (.85 + .3 * rnd()))
      E[i] = vel * shape(t, dur, o) * (!trem ? 1 : last < 0 ? .5 : .5 + .5 * Math.exp(-(t - last) / .03))
    }
    const env = t => E[Math.min(E.length - 1, Math.round(t * SR))], wander = drifter(.00006)
    sing(own, at, f, K, (a, e) => {
      const fc = lo + hi * e
      for (let k = 1; k <= K; k++) a[k] = 1 / k / (1 + (k * f / fc) ** 2.5)
    }, env, t => det * (1 + wander()) * (1 - .006 * Math.exp(-t / .05)) * (1 + vib * clamp((t - .12) / .3) * Math.sin(TAU * vr * t + vo)), g)
    const hiss = biquad('bp', 3200 + 800 * rnd(), 1.2)
    for (let i = at; i < len; i++) {
      const t = (i - at) / SR
      out[i] += body.reduce((x, b) => b(x), own[i]) + (bow + .12 * Math.exp(-t / .03)) * g * hiss(wn()) * env(t)
    }
  }
  return out
}

const VOWEL = {
  a: [[[600, 60, 0], [1040, 70, -7], [2250, 110, -9], [2450, 120, -9], [2750, 130, -20]], [[650, 80, 0], [1080, 90, -6], [2650, 120, -7], [2900, 130, -8], [3250, 140, -22]],
    [[800, 80, 0], [1150, 90, -4], [2800, 120, -20], [3500, 130, -36], [4950, 140, -60]], [[800, 80, 0], [1150, 90, -6], [2900, 120, -32], [3900, 130, -20], [4950, 140, -50]]],
  o: [[[400, 40, 0], [750, 80, -11], [2400, 100, -21], [2600, 120, -20], [2900, 120, -40]], [[400, 40, 0], [800, 80, -10], [2600, 100, -12], [2800, 120, -12], [3000, 120, -26]],
    [[450, 70, 0], [800, 80, -9], [2830, 100, -16], [3500, 130, -28], [4950, 135, -55]], [[450, 70, 0], [800, 80, -11], [2830, 100, -22], [3800, 130, -22], [4950, 135, -50]]],
}

function choir({ f, vel, dur }, o) {
  const { singers = 8, cents = 9, rel = .4, vowel = 'a', breath = .04 } = o
  const len = Math.ceil((dur + rel * 6 + .05) * SR), dry = new Float32Array(len), out = new Float32Array(len), K = Math.max(1, Math.min(60, Math.floor(6500 / f)))
  const env = t => vel * shape(t, dur, o)
  for (let s = 0; s < singers; s++) {
    const det = 2 ** ((rnd() - .5) * 2 * cents / 1200), at = Math.floor(rnd() * .04 * SR), vr = 4.8 + rnd(), vo = rnd() * TAU, g = (.8 + .4 * rnd()) / Math.sqrt(singers)
    let drift = 0
    sing(dry, at, f, K, a => {
      for (let k = 1; k <= K; k++) a[k] = k ** -1.15
    }, env, t => det * (1 + (drift += (wn() * .00004 - drift * .0005)) + .007 * clamp((t - .2) / .4) * Math.sin(TAU * vr * t + vo)), g)
  }
  for (let i = 0; i < len; i++) dry[i] += breath * wn() * env(i / SR)
  const bank = VOWEL[vowel][f < 165 ? 0 : f < 260 ? 1 : f < 400 ? 2 : 3].map(([F, B, db]) => [biquad('bp', F, F / (B * 1.6)), 10 ** (db / 20)])
  for (let i = 0; i < len; i++) out[i] = bank.reduce((y, [bp, gain]) => y + gain * bp(dry[i]), 0) * 2.2 + .04 * dry[i]
  return out
}

function hit(f, v, modes, { glide = .02, gtau = .08, mallet = 900, mtau = .006, mamp = .5, len = 4, tscale = 1 } = {}) {
  const n = Math.ceil(len * SR), out = new Float32Array(n)
  for (const [r, amp, tau] of modes) {
    const fk = f * r, d = Math.exp(-1 / (tau * tscale * SR))
    if (fk > 12000) continue
    let ph = rnd() * TAU, e = amp * (r > 1.6 ? v ** 1.6 : v)
    for (let i = 0; i < n && e > 1e-5; i++) {
      ph += TAU * fk * (1 + glide * v * Math.exp(-i / SR / gtau)) / SR
      out[i] += e * Math.sin(ph)
      e *= d
    }
  }
  const lp = biquad('lp', mallet * (.6 + v), .7), rise = .0015 * SR
  for (let i = 0; i < .08 * SR; i++) out[i] = out[i] * Math.min(1, i / rise) + mamp * v * lp(wn()) * Math.exp(-i / SR / mtau)
  return out
}

function roll(f, vel, dur, modes, opts, { rate = 14, from = .12, curve = 2 }) {
  const steps = [.3, .55, .8, 1], layers = steps.map(v => hit(f, v, modes, opts)), n = Math.ceil((dur + (opts.len ?? 4)) * SR), out = new Float32Array(n)
  let t = rnd() * .02, side = 0
  while (t < dur) {
    const rel = from + (1 - from) * (t / dur) ** curve, li = Math.min(3, Math.floor(rel * 4)), L = layers[li], s0 = Math.floor(t * SR), g = vel * rel * (side ? .88 : 1) * (.9 + .2 * rnd()) / steps[li]
    for (let i = 0; i < L.length && s0 + i < n; i++) out[s0 + i] += L[i] * g
    t += 1 / (rate * (.88 + .24 * rnd()))
    side ^= 1
  }
  return out
}

const TIMP = [[.62, .4, .1], [1, 1, 1.5], [1.505, .55, .95], [1.98, .38, .7], [2.44, .26, .5], [2.9, .16, .36], [3.36, .1, .26], [3.9, .06, .16], [4.4, .05, .11], [5.1, .035, .08]]
const BASS = [[1, 1, .9], [1.58, .5, .5], [2.15, .3, .3], [2.7, .2, .2], [3.3, .1, .12]]
const TAIKO = [[1, 1, .45], [1.52, .55, .25], [2.07, .35, .15], [2.63, .2, .09], [3.2, .12, .06]]
const TUBE = [[.617, .06, 4], [1.21, .4, 4.5], [2, 1, 4], [2.99, .8, 3.2], [4.17, .55, 2.4], [5.56, .3, 1.6], [7.14, .18, 1.1], [8.9, .1, .7]]

function timp({ f, vel, dur }, o = {}) {
  const opts = { mallet: 900, mtau: .006, mamp: .45, len: 4, tscale: (110 / f) ** .3 }
  return o.roll ? roll(f, vel, dur, TIMP, opts, o) : hit(f, vel, TIMP, opts)
}

function partials(n, len, make) {
  const out = new Float32Array(Math.ceil(len * SR))
  for (let j = 0; j < n; j++) {
    const [fk, amp, bloom, tau] = make(j), w = TAU * fk / SR, cw = Math.cos(w), sw = Math.sin(w), d = Math.exp(-1 / (tau * SR)), b = Math.exp(-1 / (bloom * SR))
    let c = Math.cos(rnd() * TAU), s = Math.sin(rnd() * TAU), e = amp, u = 1
    for (let i = 0; i < out.length && e > 1e-6; i++) {
      out[i] += e * (1 - u) * s
      const c2 = c * cw - s * sw
      s = s * cw + c * sw
      c = c2
      e *= d
      u *= b
    }
  }
  return out
}

function tam({ vel }) {
  const out = partials(520, 6, () => {
    const oct = rnd() * 6, fk = 70 * 2 ** oct
    return [fk, (.4 + rnd()) / Math.sqrt(fk / 70) * .12, .03 + .7 * (oct / 6) ** 1.5 + .15 * rnd(), 3.8 * (70 / fk) ** .25]
  }), lp = biquad('lp', 400), wash = biquad('bp', 3000, .5), hp = biquad('hp', 1500)
  for (let i = 0; i < out.length; i++) {
    const t = i / SR
    out[i] = vel * (out[i] + .5 * Math.sin(TAU * 52 * t) * Math.exp(-t / .3) * Math.min(1, t / .004) + .5 * lp(wn()) * Math.exp(-t / .05) + .35 * hp(wash(wn())) * (1 - Math.exp(-t / .35)) * Math.exp(-t / 1.6))
  }
  return out
}

function crash({ vel }, o = {}) {
  const { tau = 1.6 } = o, out = partials(260, 5, () => {
    const fk = 350 * 2 ** (rnd() * 4.8)
    return [fk, (.3 + rnd()) * .022, .0008, tau * (1500 / fk) ** .35]
  }), hp = biquad('hp', 2800), lp = biquad('lp', 11000)
  for (let i = 0; i < out.length; i++) {
    const t = i / SR
    out[i] = vel * (out[i] + lp(hp(wn())) * (.55 * Math.exp(-t / (tau * .45)) + .9 * Math.exp(-t / .02)) * Math.min(1, t / .001))
  }
  return out
}

function sus({ vel, dur }, o = {}) {
  const { from = .03, ring = .8 } = o, n = Math.ceil((dur + 4) * SR), out = new Float32Array(n), shine = partials(50, dur + 4, () => {
    const fk = 2400 * 2 ** (rnd() * 2)
    return [fk, (.3 + rnd()) * .03, .001, 4]
  }), a = biquad('bp', 6200, .6), b = biquad('bp', 3000, .9), hp = biquad('hp', 1200)
  const tr = rnd() * TAU
  for (let i = 0; i < n; i++) {
    const t = i / SR, grow = from ** (1 - clamp(t / dur)) * (t > dur ? Math.exp(-(t - dur) / ring) : 1) * (1 + .18 * Math.sin(TAU * 11.5 * t + tr))
    const x = wn()
    out[i] = vel * grow * (hp(a(x) + .6 * b(x)) * .9 + shine[i])
  }
  return out
}

function bell({ f, vel }) {
  const n = Math.ceil(6 * SR), out = new Float32Array(n), scale = (523 / f) ** .4
  for (const [r, amp, tau] of TUBE) for (const [det, share] of [[1, .62], [1.0009, .38]]) {
    const fk = f * r * det, w = TAU * fk / SR, cw = Math.cos(w), sw = Math.sin(w), d = Math.exp(-1 / (tau * scale * SR))
    if (fk > 12000) continue
    let c = 1, s = 0, e = amp * share * (r > 3 ? vel ** 1.4 : vel)
    for (let i = 0; i < n && e > 1e-6; i++) {
      out[i] += e * s
      const c2 = c * cw - s * sw
      s = s * cw + c * sw
      c = c2
      e *= d
    }
  }
  const click = biquad('bp', 3600, 1.4)
  for (let i = 0; i < .03 * SR; i++) out[i] = out[i] * Math.min(1, i / 30) + .3 * vel * click(wn()) * Math.exp(-i / SR / .004)
  return out
}

export const ORCH = {
  trumpet: (n, o) => brass(n, { players: 3, lo: 420, hi: 2500, tilt: .15, att: .035, vib: .0025, scoop: .012, ...o }),
  horn: (n, o) => brass(n, { players: 4, lo: 220, hi: 1700, tilt: .35, att: .06, scoop: .008, buzz: .05, ...o }),
  trombone: (n, o) => brass(n, { players: 3, lo: 260, hi: 2200, tilt: .2, att: .045, scoop: .012, ...o }),
  tuba: (n, o) => brass(n, { players: 2, lo: 120, hi: 650, tilt: .4, att: .06, scoop: .006, buzz: .05, ...o }),
  strings, choir, timp, tam, crash, sus, bell,
  bass: ({ f, vel }) => hit(f, vel, BASS, { glide: .08, gtau: .05, mallet: 300, mtau: .02, mamp: .9, len: 4 }),
  taiko: ({ f, vel }) => hit(f, vel, TAIKO, { glide: .2, gtau: .03, mallet: 1800, mtau: .008, mamp: 1.1, len: 3 }),
}
