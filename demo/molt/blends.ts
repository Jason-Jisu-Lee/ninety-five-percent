import { ease } from './draw'
import { GHOSTS, STAGES } from './sprites'

export type Shot = [img: HTMLCanvasElement, a: number, dy: number]

export const BLENDS: [name: string, say: string, mix: (i: number, u: number) => Shot[]][] = [
  ['Cross-dissolve', 'the old body fades out as the new one fades in', (i, u) => [[STAGES[i], 1 - ease(u), 0], [STAGES[i + 1], ease(u), 0]]],
  ['Ghost', 'the old body turns into a pale ghost that drifts back as it fades', (i, u) => {
    const n = ease(Math.min(1, u * 2))
    return [[GHOSTS[i], .8 * (1 - ease(u)), Math.round(6 * ease(u))], [STAGES[i], 1 - n, 0], [STAGES[i + 1], n, 0]]
  }],
  ['Stepped', 'the same change in 4 held steps, pixel art style', (i, u) => {
    const s = Math.min(3, Math.floor(u * 4))
    return [[STAGES[i], 1 - s / 3, 0], [STAGES[i + 1], (s + 1) / 4, 0]]
  }],
]
