import { level, save } from '../../core/save/save'
import { COLORS } from '../../data/dragonfly/colors'
import { STAT } from '../../data/dragonfly/stats'
import TABS from '../../data/lair/list.json'
import { card } from '../parts/card'
import type { Details } from '../parts/details'
import { MANUAL } from '../lair/about'
import { fill } from '../lair/fill'
import { rows, shown } from '../lair/stats'

const ITEMS = TABS.flatMap(c => c.items), BORN = TABS.find(c => c.name === 'Instinct')!.items.map(i => i.name)
const say = (name: string) => fill(name, ITEMS.find(i => i.name === name)!.text, false).replace(MANUAL, '').split('. ').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('. ')
const me = (): Details => ({
  name: 'Dragonfly', col: COLORS[save.color], about: 'Agile predatory insect',
  rows: rows().map(([n, s, , , hint], i) => [n, shown(i, STAT[s], STAT.speed), hint]),
  skills: BORN.filter(n => level(n)).map(n => [n, say(n)]),
})

export function flyCard() {
  const c = card(me)
  return { ...c, open: () => c.open(true) }
}
