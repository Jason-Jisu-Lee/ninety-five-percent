import { num, whole } from '../../core/math/num'
import { own } from '../../core/save/save'
import { CM } from '../../data/dragonfly/flight'
import { PREY, type Kind } from '../../data/enemies/enemies'
import type { Prey } from '../../world/creatures/prey'
import { card } from '../parts/card'
import { ORB_ROW, type Details } from '../parts/details'
import { UI } from '../../data/look/palette'
import { parts } from '../text/sum'
import { traits } from './traits'

export function foe(kind: Kind, hp = PREY[kind].hp): Details {
  const k = PREY[kind]
  return {
    name: k.name, col: UI.text, about: k.text, skills: traits(k),
    rows: [
      ...(k.power ? [['Damage', num(k.power), 'Damage per attack'], k.sting ? ['Attack speed', 'once', `${k.many} have ${Math.round((k.odds || 1) * 100)}% chance to sting once in their lifetime`] : ['Attack speed', num(1 / k.strike) + '/s', 'Attacks per second while held']] as Details['rows'] : []),
      ['Health', hp < k.hp ? `${Math.max(0, Math.min(Math.ceil(hp), Math.round(k.hp) - 1))} / ${Math.round(k.hp)}` : String(Math.round(k.hp)), 'Hit points'],
      ['Speed', whole(k.speed / CM) + ' cm/s', 'Flying speed'],
      [ORB_ROW, num(k.blood * (1 + own('greed')) + own('bounty')), 'Lifeblood Count', own('bounty') || own('greed') ? parts(k.blood, k.blood * own('greed'), own('bounty')) : undefined],
    ],
  }
}

export const enemyCard = () => card((p: Prey) => foe(p.kind, p.hp))
