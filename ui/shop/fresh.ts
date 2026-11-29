import { save, store } from '../../core/save/save'
import { QUESTS } from '../../data/game/quests'
import { listed, seen } from './rules'

const grown = () => QUESTS.slice(0, save.quest).filter(q => q.gives === 'Lair Expansion').length
const shown = () => listed(0, false).flatMap(t => t.items.filter(it => seen(0, t.name, (it.tier || 1) - 1, it.name)).map(it => it.name))

export function spot(mark = true) {
  const now = shown()
  if (mark && grown() > save.grew) save.fresh = [...save.fresh, ...now.filter(n => !save.known.includes(n))]
  Object.assign(save, { grew: mark ? grown() : save.grew, known: [...new Set([...save.known, ...now])] })
  store()
}

export const novel = (name: string) => save.fresh.includes(name)

export function noted(name: string) {
  if (!novel(name)) return
  save.fresh = save.fresh.filter(n => n !== name)
  store()
}
