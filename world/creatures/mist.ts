import type { Ctx } from '../../core/screen/canvas'
import { MIST } from '../../data/game/mist'

const rnd = (n: number) => (Math.sin(n * 127.1) * 43758.5453) % 1, frac = (n: number) => n - Math.floor(n)

export function specks(g: Ctx, cx: number, cy: number, t: number, shown: number, reach = MIST.reach) {
  for (let i = 0, n = Math.max(MIST.few, Math.round(MIST.specks * (reach / MIST.reach) ** 2)); i < n; i++) {
    if (rnd(i + 11) * .5 + .5 > shown) continue
    const life = frac(t * (.12 + Math.abs(rnd(i)) * .1) + Math.abs(rnd(i + 9))), a = rnd(i + 3) * 6.283 + t * (.3 + rnd(i + 5) * .4), d = reach * (.25 + .75 * Math.abs(rnd(i + 7)))
    if (life > .85 && i % 3) continue
    g.fillStyle = MIST.ink[i % 3 ? i % 2 ? 0 : 1 : 2]
    g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * .6 - life * 5), 1, 1)
  }
}

export function ring(g: Ctx, cx: number, cy: number, t: number, reach: number) {
  const n = Math.round(reach * 6.283)
  g.fillStyle = MIST.ink[2]
  for (let i = 0; i < n; i++) if ((i + Math.floor(t * 8)) % 3 === 0) g.fillRect(Math.round(cx + Math.sin(i / n * 6.283) * reach), Math.round(cy - Math.cos(i / n * 6.283) * reach * .6), 1, 1)
}
