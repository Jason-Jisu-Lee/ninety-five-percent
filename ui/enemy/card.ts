import { num, whole } from '../../core/math/num'
import { own } from '../../core/save/save'
import { prize } from '../../core/save/trophy'
import { CM } from '../../data/dragonfly/flight'
import { PREY, type Kind } from '../../data/enemies/enemies'
import { GHOST } from '../../data/game/ghost'
import type { Prey } from '../../world/creatures/prey'
import { card } from '../parts/card'
import { ORB_ROW, type Details } from '../parts/details'
import { FOREST, UI } from '../../data/look/palette'
import { parts, type Part } from '../text/sum'
import { traits } from './traits'

const more = (base: number, now: number): Part[] => [['(' + num(base), UI.text], ['+' + num(now - base), GHOST.ink], [')', UI.text]]
const plus = (): Part[] => own('bounty') ? [['+' + num(own('bounty')), UI.gold]] : []

export function foe(kind: Kind, hp = PREY[kind].hp, ghost?: Prey['ghost'], gold = false): Details {
  const k = PREY[kind], top = ghost?.top ?? k.hp, hit = ghost?.hit ?? k.power, ink = ghost ? GHOST.ink : gold ? FOREST.yellow : undefined, rich = gold ? own('rich') : 1
  const pay = (k.blood * (1 + own('greed') + prize(kind)) * rich + own('bounty')) * (ghost ? GHOST.pay : 1), body = (flat: number) => parts(k.blood, k.blood * own('greed'), flat, '', k.blood * prize(kind))
  const split: Part[] | undefined = ghost ? [...body(own('bounty')), ['x' + GHOST.pay, GHOST.ink]] : gold ? [...body(0), ['x' + num(rich), FOREST.yellow], ...plus()] : own('bounty') || own('greed') || prize(kind) ? body(own('bounty')) : undefined
  return {
    name: (ghost ? 'Ghost ' : gold ? 'Golden ' : '') + k.name, col: ink ?? UI.text, about: k.text, skills: traits(k),
    rows: [
      ...(k.power ? [['Damage', num(hit), 'Damage per attack', ghost ? more(k.power, hit) : undefined, ghost && ink], k.sting ? ['Attack speed', 'once', `${k.many} have ${Math.round((k.odds || 1) * 100)}% chance to sting once in their lifetime`] : ['Attack speed', num(1 / k.strike) + '/s', 'Attacks per second while held']] as Details['rows'] : []),
      ['Health', hp < top ? `${Math.max(0, Math.min(Math.ceil(hp), Math.round(top) - 1))} / ${Math.round(top)}` : String(Math.round(top)), 'Hit points', ghost ? more(k.hp, top) : undefined, ghost && ink],
      ['Speed', whole(k.speed / CM) + ' cm/s', 'Flying speed'],
      [ORB_ROW, num(pay), 'Lifeblood Count', split, ink],
    ],
  }
}

export const enemyCard = () => card((p: Prey) => foe(p.kind, p.hp, p.ghost, p.gold))
