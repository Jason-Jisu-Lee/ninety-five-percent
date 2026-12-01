import { save } from '../../core/save/save'
import { ARMED, QUESTS } from '../../data/game/quests'
import { AFTER, BEFORE, FIRST, GROWN, WAVE } from '../../data/shop/open'
import SHOP from '../../data/shop/list.json'
import { said } from '../quest/quest'

let cap = Infinity
const SHOPS = ['Blood shop', 'Evolution shop'].map(n => SHOP.filter(t => t.shop === n))
const gate = (tab: string, name: string) => AFTER[name] ?? (BEFORE[tab]?.includes(name) === false ? GROWN : '')
export const before = (kind = '') => {
  const i = QUESTS.findIndex(q => kind === ARMED ? q.arms : q.kind === kind)
  return !!kind && (i < 0 || Math.min(save.quest, cap) <= i)
}
const held = (tier: number) => tier > 1 && (!WAVE[tier] || before(WAVE[tier]))

export const freeze = (on: boolean) => void (cap = on ? said() : Infinity)
export const early = (side: number) => !side && !save.fed
export const veiled = (side: number, name: string) => early(side) && !FIRST[name] || !side && before(AFTER[name])
export const listed = (side: number, peek: boolean) => [...SHOPS[side].filter(t => !veiled(side, t.name)), ...SHOPS[side].filter(t => peek && veiled(side, t.name))]
export const seen = (side: number, tab: string, it?: { name: string; tier: number }) => !!it && !veiled(side, tab) && !held(it.tier) && (!early(side) || !!FIRST[tab]?.includes(it.name)) && !before(gate(tab, it.name))
