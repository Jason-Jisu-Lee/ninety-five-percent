import { QUESTS } from '../../data/game/quests'
import { save } from './save'

export const armed = () => {
  const i = QUESTS.findIndex(q => q.arms)
  return i >= 0 && save.quest > i
}
