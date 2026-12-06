import type { Stat } from '../dragonfly/stats'

export type Bonus = { name: string; stat?: Stat; add?: number }

export const MIGRATE = { picks: 3 }
export const BONUSES: Bonus[] = [{ name: 'Placeholder' }, { name: 'Placeholder' }, { name: 'Placeholder' }]
