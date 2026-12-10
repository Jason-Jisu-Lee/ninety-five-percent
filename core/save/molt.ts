import { MOLT, MOLTS, type Molt } from '../../data/game/molts'
import { armed } from './armed'
import { afford, grow, level, morph, own, save, strain } from './save'

export { morph }
export const molting = () => own('molt') > 0
export const need = () => MOLT.need(morph.n)
export const ready = () => molting() && afford(need())

export function deal() {
  const pool = MOLTS.filter(m => (!m.needs || level(m.needs)) && (m.stat !== 'health' || armed()))
  return Array.from({ length: MOLT.picks }, () => pool.splice(Math.random() * pool.length | 0, 1)[0])
}

export function take(m: Molt) {
  save.blood = Math.max(0, save.blood - need())
  morph.n++
  strain[m.stat] = (strain[m.stat] ?? 0) + m.add
  grow()
}

export function shed() {
  morph.n = morph.t = 0
  save.slain = []
  for (const s of Object.keys(strain)) delete strain[s as keyof typeof strain]
  grow()
}
