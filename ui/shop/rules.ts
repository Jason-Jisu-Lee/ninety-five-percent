import { level, save } from '../../core/save/save'
import { ARMED, QUESTS } from '../../data/game/quests'
import { AFTER, BEFORE, FIRST, FREE, GROWN, HIDDEN, LATER, NEEDS, OPEN, RIPE } from '../../data/shop/open'
import SHOP from '../../data/shop/list.json'
import { UPGRADES } from '../../data/shop/upgrades'

const SHOPS = ['Blood shop', 'Evolution shop'].map(n => SHOP.filter(t => t.shop === n))
const gate = (tab: string, name: string) => AFTER[name] ?? (BEFORE[tab]?.includes(name) === false ? GROWN : '')
const before = (kind = '') => {
  const i = QUESTS.findIndex(q => kind === ARMED ? q.arms : q.kind === kind)
  return !!kind && (i < 0 || save.quest <= i)
}

export const early = (side: number) => !side && !save.fed
export const veiled = (side: number, name: string) => HIDDEN.includes(name) || early(side) && !FIRST[name] || !side && before(AFTER[name])
export const listed = (side: number, peek: boolean) => [...SHOPS[side].filter(t => !veiled(side, t.name)), ...SHOPS[side].filter(t => peek && veiled(side, t.name))]
export const seen = (side: number, tab: string, tier: number, name: string) => !veiled(side, tab) && tier < FREE && !LATER.includes(name) && (!OPEN[tab] || OPEN[tab].includes(name)) && (!early(side) || !!FIRST[tab]?.includes(name)) && (!NEEDS[name] || level(NEEDS[name]) >= Math.min(RIPE, UPGRADES[NEEDS[name]][2].length)) && !before(gate(tab, name))
