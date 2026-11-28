import { ARMED, QUESTS } from '../../data/game/quests'
import { save } from './save'

export const armed = () => {
  const i = QUESTS.findIndex(q => q.kind === ARMED)
  return i >= 0 && save.quest > i
}
