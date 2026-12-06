import { PAY } from '../../data/dragonfly/fight'
import { own, save } from './save'

export const prize = (kind: string) => +((save.tally[kind] ?? 0) >= PAY.trophy) * own('trophy') * PAY.prize
