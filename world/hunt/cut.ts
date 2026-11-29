import { own } from '../../core/save/save'
import { DART } from '../../data/dragonfly/fight'

export const cut = () => own('auto') ? DART.auto : 1
