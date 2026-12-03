export const SWING = { time: .5, hit: .42, rise: 1.4, low: 5, horn: 5.4, near: 120 }

type Moves = { attack: string; front: number; rear: number; waist: number; curl: number; soft: number; walk: number }
const set = (attack: string, front: number, rear: number, soft = 1, walk = 0, waist = 0, curl = 0): Moves => ({ attack, front, rear, soft, walk, waist, curl })

export const MOVES: Record<string, Moves> = {
  bumblebee: set('sting', 4.2, 3.6, 0, 0, -.5, 1.9),
  wasp: set('sting', 4.5, 6, 0, 0, -.2, 1.15),
  cicada: set('lunge', 4, 6),
  locust: set('lunge', 4.8, 6),
  mantis: set('slash', 8.4, 9, 1, 6),
  waterbug: set('lunge', 6, 6.5),
  hornet: set('sting', 5.7, 8, 1, 0, -.2, .95),
  stagbeetle: set('clamp', 9.4, 6.6, 1, 5),
  rhinobeetle: set('lift', 11, 8.2, 1, 4),
}
