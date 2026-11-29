import { sound } from '../../audio/player/sound'

export function hovered(i: number, was: number) {
  if (i >= 0 && i !== was) sound('hover')
  return i
}
