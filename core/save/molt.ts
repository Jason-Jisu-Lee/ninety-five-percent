import { MOLT, MOLTS, type Molt } from '../../data/game/molts'
import { armed } from './armed'
import { grow, level, morph, own, strain } from './save'

export { morph }
export const molting = () => own('molt') > 0
export const need = () => MOLT.need(morph.n)
export const due = () => molting() && morph.fed >= need()
export const feed = (n: number) => void (morph.fed += +molting() * n)

export function deal() {
  const pool = MOLTS.filter(m => (!m.needs || level(m.needs)) && (m.stat !== 'health' || armed()))
  return Array.from({ length: MOLT.picks }, () => pool.splice(Math.random() * pool.length | 0, 1)[0])
}

export function take(m: Molt) {
  morph.fed -= need()
  morph.n++
  strain[m.stat] = (strain[m.stat] ?? 0) + m.add
  grow()
}

export function shed() {
  Object.assign(morph, { fed: 0, n: 0 })
  for (const s of Object.keys(strain)) delete strain[s as keyof typeof strain]
  grow()
}
