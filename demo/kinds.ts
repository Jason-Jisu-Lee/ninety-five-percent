import { SHAPES } from '../world/creatures/shapes'
import { MARSH } from './bugs'
import type { Make, Pose } from './paint'

type Flap = (t: number, i: number) => Pose
export type Attack = 'sting' | 'lunge' | 'clamp' | 'slash' | 'lift'
export type Kind = { name: string; make: Make; flap: Flap; rate: string; front: number; rear: number; attack: Attack; waist: number; curl: number; ground: boolean; lands: boolean; about: string }

const flick = (beat: number): Flap => (t, i) => [[(t * beat + i * .37) % 1 >= .5 ? .45 : 1, false]]
const smooth = (n: number): Flap => (t, i) => [[.725 + .275 * Math.sin(t * 2 * Math.PI * n + i), false]]
const kind = (name: string, make: Make, flap: Flap, rate: string, front: number, rear: number, attack: Attack, about: string, ground = false, lands = true, waist = 0, curl = 0): Kind => ({ name, make, flap, rate, front, rear, attack, about, ground, lands, waist, curl })

export const KINDS: Kind[] = [
  kind('Bumblebee', SHAPES.bumblebee, flick(14), 'as before', 4.2, 3.6, 'sting', 'Tucks its tail under its body and stings from below', false, true, -.5, 1.9),
  kind('Cicada', MARSH.cicada, smooth(14), '14 a second', 4, 6, 'lunge', 'Rams the dragonfly with its heavy head'),
  kind('Locust', MARSH.locust, smooth(12), '12 a second', 4.8, 6, 'lunge', 'Lunges and bites'),
  kind('Wasp', SHAPES.wasp, flick(14), 'as before', 4.5, 6, 'sting', 'Tucks its tail under its body and stings from below', false, false, -.2, 1.15),
  kind('Mantis', MARSH.mantis, smooth(10), '10 a second', 8.4, 9, 'slash', 'Swings one claw out wide and slashes across, left then right', true),
  kind('Giant water bug', MARSH.waterbug, smooth(10), '10 a second', 6, 6.5, 'lunge', 'Grabs with its front legs and stabs with its beak'),
  kind('Hornet', MARSH.hornet, smooth(14), '14 a second', 5.7, 8, 'sting', 'Tucks its tail under its body and stings from below', false, false, -.2, .95),
  kind('Stag beetle', MARSH.stagbeetle, smooth(11), '11 a second', 9.4, 6.6, 'clamp', 'Opens its jaws wide, then clamps them over the dragonfly', true),
  kind('Rhinoceros beetle', MARSH.rhinobeetle, smooth(11), '11 a second', 11, 8.2, 'lift', 'Dips its horn under the dragonfly, then flips it upward', true),
]
