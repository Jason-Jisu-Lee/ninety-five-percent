import { cast, PREY, type Kind } from '../../data/enemies/enemies'
import { BARRED, NEEDS } from '../../data/lair/open'
import { QUESTS } from '../../data/game/quests'
import { WILD, type Wild } from '../../data/game/wild'
import { afford, grow, level, own, save, spend, store } from './save'

const top = (stage: number) => cast(stage).reduce((a, b) => PREY[b].unlock > PREY[a].unlock ? b : a), MAYFLY = WILD.findIndex(w => w.kind === 'mayfly'), STUDY = QUESTS.findIndex(q => q.kind === 'anatomy')

export const reach = () => WILD.slice(0, save.got).reduce((n, w) => Math.max(n, w.stage), 1)
export const owns = (kind: string) => WILD.findIndex(w => w.kind === kind) < save.got
export const roster = (stage: number): Kind[] => [...stage > 1 ? [top(stage - 1)] : [], ...cast(stage).filter(k => stage > reach() || !PREY[k].unlock || owns(k))]
export const barred = (w?: Wild) => !!w?.kind && !!BARRED[w.kind] && !level(BARRED[w.kind])
export const early = (w?: Wild) => !!w && WILD.indexOf(w) > MAYFLY && save.quest <= STUDY
export const lacks = (w?: Wild) => early(w) || !!w?.kind && !!NEEDS[w.kind] && level(NEEDS[w.kind][0]) < NEEDS[w.kind][1]

export function unlock() {
  const w = WILD[save.got]
  if (!w || !afford(w.cost) || barred(w) || lacks(w)) return
  save.got += 1 + +!w.kind * own('marsh')
  spend(w.cost)
  save.far = Math.max(save.far, w.stage)
  grow()
  store()
  return w
}
