import { LUNGE } from '../../data/dragonfly/fight'
import { cut } from '../../world/hunt/cut'

const END = 2, WIDE = 16

export function squeeze(r: number, far: number) {
  const top = LUNGE.far * cut()
  return far > top ? r : Math.round(END + (WIDE - END) * Math.max(0, far - LUNGE.near) / (top - LUNGE.near))
}
