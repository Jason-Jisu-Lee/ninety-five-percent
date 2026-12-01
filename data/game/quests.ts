import type { Kind } from '../enemies/enemies'

export const REVEAL = 2, ARMED = 'armed', LINGER = 1.5, BIG = 'junebeetle'
export const QUESTS: { kind: Kind | 'look' | 'self' | 'feast' | 'dart' | 'anatomy' | 'auto' | 'hatch' | 'molt' | 'marsh' | 'evolve' | `buy ${Kind}`; n: number; blood: number; text: string; hint?: string; gives?: string; arms?: boolean }[] = [
  { kind: 'fruitfly', n: 3, blood: 5, text: 'Kill 3 fruit flies' },
  { kind: 'look', n: 1, blood: 5, text: 'View fruit fly details by clicking it' },
  { kind: 'self', n: 1, blood: 8, text: 'View dragonfly details' },
  { kind: 'feast', n: 1, blood: 15, text: 'Visit the Lair', hint: '(Hold the Lair button)' },
  { kind: 'dart', n: 3, blood: 20, text: 'Catch a prey using Dart' },
  { kind: 'buy moth', n: 1, blood: 20, text: 'Buy a Moth' },
  { kind: 'moth', n: 3, blood: 30, text: 'Kill 3 moths' },
  { kind: 'buy mayfly', n: 1, blood: 40, text: 'Buy Mayfly' },
  { kind: 'mayfly', n: 3, blood: 0, gives: 'Lair Expansion', arms: true, text: 'Kill 3 mayflies' },
  { kind: 'anatomy', n: 4, blood: 50, text: 'Learn 4 more Anatomy upgrades at the Lair' },
  { kind: 'auto', n: 1, blood: 75, text: 'Learn Auto-Target from the Lair', hint: '(Costs 25 lifeblood)' },
  { kind: 'buy ladybug', n: 1, blood: 100, text: 'Unlock Ladybug' },
  { kind: 'hatch', n: 1, blood: 150, text: 'Hatch a second dragonfly', hint: '(Costs 100 lifeblood)' },
  { kind: 'butterfly', n: 3, blood: 250, text: 'Kill 3 Butterflies' },
  { kind: 'junebeetle', n: 3, blood: 0, gives: 'Lair Expansion', text: 'Kill 3 June beetles' },
  { kind: 'molt', n: 1, blood: 200, text: 'Buy Molts' },
  { kind: 'bumblebee', n: 3, blood: 500, text: 'Kill 3 Bumblebees' },
  { kind: 'marsh', n: 1, blood: 0, gives: 'Lair Expansion', text: 'Reach Marsh for the first time' },
  { kind: 'buy wasp', n: 1, blood: 2000, text: 'Unlock Wasp' },
  { kind: 'evolve', n: 1, blood: 0, gives: 'Unknown', text: 'Evolve' },
]
