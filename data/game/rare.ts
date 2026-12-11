import { UI } from '../look/palette'

export type Rare = { name: string; ink: string; size: number; odds: number; hp: number; power: number; pay: number; gift: number }

export const RARE = {
  kinds: [
    { name: 'Giant', ink: '#5aa0ff', size: 1.5, odds: 25, hp: 2.5, power: 1.25, pay: 5, gift: 1.02 },
    { name: 'Elder', ink: '#b678ff', size: 1.75, odds: 120, hp: 5, power: 1.5, pay: 12, gift: 1.04 },
    { name: 'Ancient', ink: UI.rare, size: 2, odds: 500, hp: 10, power: 2, pay: 30, gift: 1.1 },
  ] as Rare[],
  stage: 2, first: 'cicada', after: 3, cap: 10, wait: 10, edge: 60, late: 3, tint: .3, specks: 7, light: 24,
}
