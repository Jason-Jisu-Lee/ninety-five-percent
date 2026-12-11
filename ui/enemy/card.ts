import { num, whole } from '../../core/math/num'
import { own } from '../../core/save/save'
import { prize } from '../../core/save/trophy'
import { CM } from '../../data/dragonfly/flight'
import { PREY, type Kind } from '../../data/enemies/enemies'
import { GHOST } from '../../data/game/ghost'
import type { Rare } from '../../data/game/rare'
import type { Prey } from '../../world/creatures/prey'
import { card } from '../parts/card'
import { ORB_ROW, type Details } from '../parts/details'
import { FOREST, UI } from '../../data/look/palette'
import { parts, type Part } from '../text/sum'
import { title } from './tag'
import { traits } from './traits'

const more = (base: number, now: number): Part[] => [['(' + num(base), UI.text], ['+' + num(now - base), GHOST.ink], [')', UI.text]]

export function foe(kind: Kind, hp = PREY[kind].hp, ghost?: Prey['ghost'], gold = false, rare?: Rare): Details {
  const k = PREY[kind], top = k.hp * (rare?.hp ?? 1), [name, ink] = title(kind, !!ghost, gold, rare), rich = gold ? own('rich') : 1, flat = own('bounty'), slow = whole(k.speed / CM), fast = whole(k.speed * GHOST.speed / CM)
  const pay = (k.blood * (1 + own('greed') + prize(kind)) * rich + flat) * (ghost ? GHOST.pay : 1) * (rare?.pay ?? 1), body = (add: number) => parts(k.blood, k.blood * own('greed'), add, '', k.blood * prize(kind))
  const gilt: Part[] = [...body(0), ['x' + num(rich), FOREST.yellow], ...flat ? [['+' + num(flat), UI.gold] as Part] : []], wrap = ghost && gold && flat
  const split: Part[] | undefined = rare ? [...body(flat), ['x' + rare.pay, rare.ink]] : ghost ? [...wrap ? [['(', UI.text] as Part] : [], ...gold ? gilt : body(flat), ...wrap ? [[')', UI.text] as Part] : [], ['x' + GHOST.pay, GHOST.ink]] : gold ? gilt : flat || own('greed') || prize(kind) ? body(flat) : undefined
  return {
    name, col: ink, about: '', skills: traits(k),
    rows: [
      ...(k.power ? [['Damage', num(k.power * (rare?.power ?? 1)), 'Damage per attack'], ...k.sting ? [] : [['Attack speed', num(1 / k.strike) + '/s', 'Attacks per second while held']]] as Details['rows'] : []),
      ['Health', hp < top ? `${num(Math.max(0, Math.min(Math.ceil(hp), Math.round(top) - 1)))} / ${num(Math.round(top))}` : num(Math.round(top)), 'Hit points'],
      ['Speed', (ghost ? fast : slow) + ' cm/s', 'Flying speed', ghost ? more(slow, fast) : undefined, ghost && GHOST.ink],
      [ORB_ROW, num(pay), 'Lifeblood Count', split, ink === UI.text ? undefined : ink],
    ],
  }
}

export const enemyCard = () => card((p: Prey) => foe(p.kind, p.hp, p.ghost, p.gold, p.rare))
