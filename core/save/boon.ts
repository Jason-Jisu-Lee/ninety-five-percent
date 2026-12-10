import { RARE } from '../../data/game/rare'
import { save } from './save'

export const boon = () => Math.min(RARE.cap, +RARE.kinds.reduce((v, k, i) => v * k.gift ** (save.slain[i] ?? 0), 1).toFixed(4))
