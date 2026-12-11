import { save } from '../../core/save/save'
import { owns } from '../../core/save/wild'
import type { Kind } from '../../data/enemies/enemies'
import { QUESTS } from '../../data/game/quests'
import { RARE } from '../../data/game/rare'
import { W } from '../../data/look/screen'
import type { Prey } from '../creatures/prey'
import { where } from '../place/place'
import { rare } from './notices'
import { run } from './run'

let wait = 0, p: Prey | null = null

export function summon(dt: number) {
  const due = QUESTS[save.quest]?.kind === 'giant' || !save.rare && (save.caught[RARE.first] ?? 0) >= RARE.after
  if (!due || where.stage < RARE.stage || !owns(RARE.first) || run.sim.away) return void ([wait, p] = [0, null])
  if (p && !run.sim.prey.list.includes(p)) [wait, p] = [0, null]
  if (!p) return void ((wait += dt) >= RARE.wait && ([wait, p] = [0, run.sim.prey.call(RARE.first as Kind, RARE.kinds[0])]))
  if (!save.rare && (p.x < W - RARE.edge || (wait += dt) > RARE.late)) save.rare = true, rare.open(p)
}
