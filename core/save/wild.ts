import { cast, PREY, type Kind } from '../../data/enemies/enemies'
import { BARRED, NEEDS } from '../../data/shop/open'
import { WILD, type Wild } from '../../data/shop/wild'
import { afford, level, save, spend, store } from './save'

const top = (stage: number) => cast(stage).reduce((a, b) => PREY[b].unlock > PREY[a].unlock ? b : a)

export const reach = () => WILD.slice(0, save.got).reduce((n, w) => Math.max(n, w.stage), 1)
export const owns = (kind: string) => WILD.findIndex(w => w.kind === kind) < save.got
export const roster = (stage: number): Kind[] => [...stage > 1 ? [top(stage - 1)] : [], ...cast(stage).filter(k => stage > reach() || !PREY[k].unlock || owns(k))]
const short = (w: Wild | undefined, need: Record<string, string>) => !!w?.kind && !!need[w.kind] && !level(need[w.kind])
export const barred = (w?: Wild) => short(w, BARRED), lacks = (w?: Wild) => short(w, NEEDS)

export function unlock() {
  const w = WILD[save.got]
  if (!w || !afford(w.cost) || barred(w) || lacks(w)) return
  save.got++
  spend(w.cost)
  save.far = Math.max(save.far, w.stage)
  store()
  return w
}
