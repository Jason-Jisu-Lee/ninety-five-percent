import { ADAPT } from '../../data/game/adapt'
import { grow, morph, own } from './save'

export function adapt(lap: number) {
  const n = lap / ADAPT.every | 0
  if (own('adapt') && n !== morph.t) morph.t = n, grow()
}
