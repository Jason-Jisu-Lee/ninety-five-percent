import { SR, TAU } from '../chip/tables.mjs'

const LEN = .85, PENT = [0, 2, 4, 7, 9], PARTS = [[1, 1, 1], [2.76, .45, .5], [5.4, .2, .25]]
const hz = n => 440 * 2 ** ((84 + 12 * Math.floor(n / 5) + PENT[n % 5] - 69) / 12)

export function mist() {
  const out = new Float32Array(LEN * SR)
  for (let k = 0; k < 10; k++) {
    const at = (k * .032 + k * k * .0032) * SR | 0, f = hz(14 - k), loud = .5 * (1 - k / 14)
    for (let i = 0; at + i < out.length; i++) {
      const t = i / SR
      for (const [ratio, gain, fade] of PARTS) if (f * ratio < 20000) out[at + i] += loud * gain * Math.min(1, t / .002) * Math.sin(TAU * f * ratio * t) * Math.exp(-t / (.12 * fade))
    }
  }
  for (let i = .09 * SR | 0, d = i; i < out.length; i++) out[i] += out[i - d] * .3
  for (let i = 0; i < out.length; i++) out[i] *= Math.min(1, (out.length - i) / (.08 * SR))
  return out
}
