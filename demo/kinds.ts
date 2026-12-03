import { SHAPES } from '../world/creatures/shapes'
import { MARSH } from './bugs'
import type { Make, Pose } from './paint'

type Flap = (t: number, i: number) => Pose
export type Attack = 'sting' | 'lunge'
export type Kind = { name: string; make: Make; flap: Flap; rate: string; front: number; rear?: number; attack: Attack; waist: number; weapon: boolean; ground: boolean; lands: boolean; about: string }

const flick = (beat: number): Flap => (t, i) => [[(t * beat + i * .37) % 1 >= .5 ? .45 : 1, false]]
const smooth = (n: number): Flap => (t, i) => [[.725 + .275 * Math.sin(t * 2 * Math.PI * n + i), false]]

export const KINDS: Kind[] = [
  { name: 'Bumblebee', make: SHAPES.bumblebee, flap: flick(14), rate: 'as before', front: 4.2, rear: 3.6, attack: 'sting', waist: -.5, weapon: false, ground: false, lands: true, about: 'Curls its tail forward and stings' },
  { name: 'Cicada', make: MARSH.cicada, flap: smooth(14), rate: '14 a second', front: 4, attack: 'lunge', waist: 0, weapon: false, ground: false, lands: true, about: 'Rams the dragonfly with its heavy head' },
  { name: 'Locust', make: MARSH.locust, flap: smooth(12), rate: '12 a second', front: 4.8, attack: 'lunge', waist: 0, weapon: false, ground: false, lands: true, about: 'Lunges and bites' },
  { name: 'Wasp', make: SHAPES.wasp, flap: flick(14), rate: 'as before', front: 4.5, rear: 6, attack: 'sting', waist: -.2, weapon: false, ground: false, lands: false, about: 'Curls its tail forward and stings' },
  { name: 'Mantis', make: MARSH.mantis, flap: smooth(10), rate: '10 a second', front: 8.4, attack: 'lunge', waist: 0, weapon: true, ground: true, lands: true, about: 'Snaps its front arms out and grabs' },
  { name: 'Giant water bug', make: MARSH.waterbug, flap: smooth(10), rate: '10 a second', front: 6, attack: 'lunge', waist: 0, weapon: true, ground: false, lands: true, about: 'Grabs with its front legs and stabs with its beak' },
  { name: 'Hornet', make: MARSH.hornet, flap: smooth(14), rate: '14 a second', front: 5.7, rear: 8, attack: 'sting', waist: -.2, weapon: false, ground: false, lands: false, about: 'Curls its tail forward and stings' },
  { name: 'Stag beetle', make: MARSH.stagbeetle, flap: smooth(11), rate: '11 a second', front: 9.4, attack: 'lunge', waist: 0, weapon: true, ground: true, lands: true, about: 'Clamps its jaws shut' },
  { name: 'Rhinoceros beetle', make: MARSH.rhinobeetle, flap: smooth(11), rate: '11 a second', front: 11, attack: 'lunge', waist: 0, weapon: true, ground: true, lands: true, about: 'Rams with its horn' },
]
