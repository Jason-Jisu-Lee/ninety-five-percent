import { level, save } from '../../core/save/save'
import { ARMED, QUESTS } from '../../data/game/quests'
import { AFTER, BEFORE, DEEP, FIRST, GROWN, ONCE, REQUIRES, WAVE } from '../../data/lair/open'
import { UPGRADES } from '../../data/lair/upgrades'
import TABS from '../../data/lair/list.json'
import { said } from '../quest/quest'

let cap = Infinity
const SIDES = ['Lair', 'Evolution'].map(n => TABS.filter(t => t.side === n))
const gate = (tab: string, name: string) => AFTER[name] ?? (BEFORE[tab]?.includes(name) === false ? GROWN : '')
export const before = (kind = '') => {
  const i = QUESTS.findIndex(q => kind === ARMED ? q.arms : q.kind === kind)
  return !!kind && (i < 0 || Math.min(save.quest, cap) <= i)
}
const held = (tier: number) => tier > 1 && (!WAVE[tier] || before(WAVE[tier]))

export const freeze = (on: boolean) => void (cap = on ? said() : Infinity)
export const tied = () => save.fed && save.quest < QUESTS.findIndex(q => q.kind === 'anatomy')
export const early = (side: number) => !side && !save.fed
export const veiled = (side: number, name: string) => early(side) && !FIRST[name] || !side && before(AFTER[name])
export const listed = (side: number, peek: boolean) => [...SIDES[side].filter(t => !veiled(side, t.name)), ...SIDES[side].filter(t => peek && veiled(side, t.name))]
export const seen = (side: number, tab: string, it?: { name: string; tier: number }) => !!it && !veiled(side, tab) && !held(it.tier) && (!early(side) || !!FIRST[tab]?.includes(it.name)) && !before(gate(tab, it.name))
const far = (name: string) => !!ONCE[name] && before(ONCE[name][0])
export const short = (name = '') => [...(REQUIRES[name] ?? []).filter(n => level(n) < (DEEP[name] ?? 1)), ...far(name) ? [ONCE[name][1]] : []]
export const needs = (name: string) => far(name) ? ONCE[name][1] : `Requires ${REQUIRES[name].join(' and ')}${DEEP[name] ? ' level ' + DEEP[name] : ''}`
export const full = (name: string) => level(name) >= (UPGRADES[name]?.[2].length || Infinity)
