import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { PREY } from '../../data/enemies/enemies'
import { GHOST } from '../../data/game/ghost'
import { drawPrey } from '../../world/creatures/draw'
import type { Prey } from '../../world/creatures/prey'

const KIND = 'butterfly', ZOOM = 4, HIGH = 9
let lens: Ctx | undefined

export function spook(g: Ctx, t: number) {
  const { width, height } = g.canvas, w = width / ZOOM, h = height / ZOOM, k = PREY[KIND]
  const moth = { kind: KIND, x: w / 2 - 2, y: h / 2 + 8, h: HIGH + Math.sin(t * 3), ang: -Math.PI / 2, hp: k.hp, wings: true, flash: 0, seed: .3, ghost: { top: k.hp, hit: k.power, left: GHOST.life / 2 } } as Prey
  lens ??= ctx(mk(w, h))
  lens.drawImage(g.canvas, width - w >> 1, height - h >> 1, w, h, 0, 0, w, h)
  drawPrey(lens, moth, t, true)
  drawPrey(lens, moth, t)
  g.imageSmoothingEnabled = false
  g.drawImage(lens.canvas, 0, 0, width, height)
}
