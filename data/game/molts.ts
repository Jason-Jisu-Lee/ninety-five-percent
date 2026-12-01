import { DEG } from '../dragonfly/flight'
import type { Stat } from '../dragonfly/stats'

export type Molt = { name: string; text: string; stat: Stat; add: number; needs?: string }

export const MOLT = { picks: 3, need: (n: number) => 50 + 5 * n * (n + 5), box: ['Molts', '', 'Fill the molt bar to choose 1 of 3 body changes', 'Molts last until this run ends'] }
export const MOLTS: Molt[] = [
  { name: 'Second Jaw', text: '+0.5 damage', stat: 'power', add: .5 },
  { name: 'Second Heart', text: '+1 health', stat: 'health', add: 1 },
  { name: 'Extra Lungs', text: '+5 stamina', stat: 'stamina', add: .2 },
  { name: 'Twin Tail', text: '+15 deg/s turning', stat: 'turn', add: 15 / DEG },
  { name: 'Spring Jaw', text: '+2 damage on a Dart bite', stat: 'lash', add: 2, needs: 'Dart' },
  { name: 'Silent Wings', text: '+2 damage on an Ambush bite', stat: 'prowl', add: 2, needs: 'Ambush' },
]
