import { num, whole } from '../../core/math/num'
import { own } from '../../core/save/save'
import { CM } from '../../data/dragonfly/flight'
import { PREY, type Kind } from '../../data/enemies/enemies'
import { GHOST } from '../../data/game/ghost'
import type { Prey } from '../../world/creatures/prey'
import { card } from '../parts/card'
import { ORB_ROW, type Details } from '../parts/details'
import { UI } from '../../data/look/palette'
import { parts, type Part } from '../text/sum'
import { traits } from './traits'

const more = (base: number, now: number): Part[] => [['(' + num(base), UI.text], ['+' + num(now - base), GHOST.ink], [')', UI.text]]

export function foe(kind: Kind, hp = PREY[kind].hp, ghost?: Prey['ghost']): Details {
  const k = PREY[kind], top = ghost?.top ?? k.hp, hit = ghost?.hit ?? k.power, ink = ghost && GHOST.ink, pay = (k.blood * (1 + own('greed')) + own('bounty')) * (ghost ? GHOST.pay : 1)
  const split = own('bounty') || own('greed') ? parts(k.blood, k.blood * own('greed'), own('bounty')) : ghost ? [['(' + num(k.blood), UI.text], [')', UI.text]] as Part[] : undefined
  return {
    name: (ghost ? 'Ghost ' : '') + k.name, col: ink || UI.text, about: k.text, skills: traits(k),
    rows: [
      ...(k.power ? [['Damage', num(hit), 'Damage per attack', ghost && more(k.power, hit), ink], k.sting ? ['Attack speed', 'once', `${k.many} have ${Math.round((k.odds || 1) * 100)}% chance to sting once in their lifetime`] : ['Attack speed', num(1 / k.strike) + '/s', 'Attacks per second while held']] as Details['rows'] : []),
      ['Health', hp < top ? `${Math.max(0, Math.min(Math.ceil(hp), Math.round(top) - 1))} / ${Math.round(top)}` : String(Math.round(top)), 'Hit points', ghost && more(k.hp, top), ink],
      ['Speed', whole(k.speed / CM) + ' cm/s', 'Flying speed'],
      [ORB_ROW, num(pay), 'Lifeblood Count', ghost ? [...split!, ['x' + GHOST.pay, GHOST.ink]] : split, ink],
    ],
  }
}

export const enemyCard = () => card((p: Prey) => foe(p.kind, p.hp, p.ghost))
