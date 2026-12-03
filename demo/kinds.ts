import { SHAPES } from '../world/creatures/shapes'
import { MARSH } from './bugs'
import type { Make, Pose } from './paint'

type Flap = (t: number, i: number) => Pose
export type Attack = 'sting' | 'twist' | 'kick' | 'thrash'
export type Kind = { name: string; make: Make; flap: Flap; rear: number; front: number; attack: Attack; lands: boolean; about: string }

const flick = (beat: number): Flap => (t, i) => [[(t * beat + i * .37) % 1 >= .5 ? .45 : 1, false]]
const blur: Flap = () => [[1, true], [.45, true]]
const smooth = (n: number): Flap => (t, i) => [[.725 + .275 * Math.sin(t * 2 * Math.PI * n + i), false]]

export const FLAPS: [how: string, who: string][] = [
  ['Fast flick, as before', 'Bumblebee, Wasp. Small wings, open and folded 14 times a second'],
  ['Blur', 'Cicada, Locust, Mantis, Hornet. Real wings beat 20 to 100+ times a second, which the eye sees as a blur'],
  ['Slow smooth flap, 3 a second', 'Giant water bug. A heavy, clumsy flier'],
  ['Shell open, wings blurred', 'Stag beetle, Rhinoceros beetle. Hard wing covers held open and still, flying wings blurred under them, as beetles really fly'],
]

export const KINDS: Kind[] = [
  { name: 'Bumblebee', make: SHAPES.bumblebee, flap: flick(14), rear: 3.6, front: 4.2, attack: 'sting', lands: true, about: 'Stings with its tail' },
  { name: 'Cicada', make: MARSH.cicada, flap: blur, rear: 6, front: 4, attack: 'thrash', lands: true, about: 'Thrashes and beats its wings into the dragonfly' },
  { name: 'Locust', make: MARSH.locust, flap: blur, rear: 7, front: 7, attack: 'kick', lands: true, about: 'Kicks back with its big hind legs' },
  { name: 'Wasp', make: SHAPES.wasp, flap: flick(14), rear: 6, front: 4.5, attack: 'sting', lands: false, about: 'Stings with its tail' },
  { name: 'Mantis', make: MARSH.mantis, flap: blur, rear: 8.5, front: 8.5, attack: 'twist', lands: true, about: 'Twists around and strikes with its front arms' },
  { name: 'Giant water bug', make: MARSH.waterbug, flap: smooth(3), rear: 6.5, front: 6, attack: 'twist', lands: true, about: 'Twists around, grabs and stabs' },
  { name: 'Hornet', make: MARSH.hornet, flap: blur, rear: 8, front: 5.7, attack: 'sting', lands: false, about: 'Stings with its tail' },
  { name: 'Stag beetle', make: MARSH.stagbeetle, flap: blur, rear: 6.6, front: 9.4, attack: 'twist', lands: true, about: 'Twists around and clamps its jaws' },
  { name: 'Rhinoceros beetle', make: MARSH.rhinobeetle, flap: blur, rear: 8.2, front: 11, attack: 'twist', lands: true, about: 'Twists around and rams with its horn' },
]
