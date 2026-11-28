import { own } from '../../core/save/save'
import { FIGHT } from '../../data/dragonfly/fight'
import { STAMINA } from '../../data/dragonfly/flight'
import { PREY, type Kind } from '../../data/enemies/enemies'

export const tough = (kind: Kind) => Math.ceil(PREY[kind].hp / own('power')) * FIGHT.bite / own('bite') > 100 / STAMINA.drain * own('stamina')
