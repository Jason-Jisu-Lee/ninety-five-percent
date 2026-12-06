import type { Ctx } from '../../core/screen/canvas'
import { PREY } from '../../data/enemies/enemies'
import { GHOST } from '../../data/game/ghost'
import { drawPrey } from '../../world/creatures/draw'
import type { Prey } from '../../world/creatures/prey'

const KIND = 'bumblebee', X = 88, Y = 80

export function spook(g: Ctx, t: number) {
  const k = PREY[KIND], bee = { kind: KIND, x: X, y: Y, h: k.h + Math.sin(t * 3) * 1.5, ang: Math.PI, hp: k.hp, wings: true, flash: 0, seed: .3, ghost: { top: k.hp, hit: k.power, left: GHOST.life / 2 } } as Prey
  drawPrey(g, bee, t, true)
  drawPrey(g, bee, t)
}
