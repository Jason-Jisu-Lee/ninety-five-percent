import { own } from '../../core/save/save'
import { LUNGE } from '../../data/dragonfly/fight'

export const cut = () => own('auto') ? LUNGE.auto : 1
