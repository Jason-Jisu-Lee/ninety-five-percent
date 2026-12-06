import { BONUSES, MIGRATE, type Bonus } from '../../data/game/migrate'

export const picks: Bonus[] = []

export function deal() {
  const pool = [...BONUSES]
  return Array.from({ length: MIGRATE.picks }, () => pool.splice(Math.random() * pool.length | 0, 1)[0])
}
