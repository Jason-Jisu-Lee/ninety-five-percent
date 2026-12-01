import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { PREY } from '../data/enemies/enemies'
import { drawPrey } from '../world/creatures/draw'
import type { Prey } from '../world/creatures/prey'
import { place } from '../world/place/place'

const CW = 264, CH = 150, OX = 30, OY = 190, LOOP = 12, IN = .6, OUT = 1, REACH = 22 * Math.sqrt(1.5), SPECKS = 51, GOLD = '#e8b04a', PINK = '#e58fb0', PALE = '#f6e6b4'
const SPOTS: [string, number, number][] = [['On water', 120, 62], ['On grass', 52, 118]]
const rnd = (n: number) => (Math.sin(n * 127.1) * 43758.5453) % 1, frac = (n: number) => n - Math.floor(n)

function specks(g: Ctx, cx: number, cy: number, t: number, shown: number) {
  for (let i = 0; i < SPECKS; i++) {
    if (rnd(i + 11) * .5 + .5 > shown) continue
    const life = frac(t * (.12 + Math.abs(rnd(i)) * .1) + Math.abs(rnd(i + 9))), a = rnd(i + 3) * 6.283 + t * (.3 + rnd(i + 5) * .4), d = REACH * (.25 + .75 * Math.abs(rnd(i + 7)))
    if (life > .85 && i % 3) continue
    g.fillStyle = i % 3 ? i % 2 ? GOLD : PINK : PALE
    g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * .6 - life * 5), 1, 1)
  }
}

const main = document.querySelector('main')!, k = PREY.moth
const figures = SPOTS.map(([name, x, y]) => {
  const part = main.appendChild(document.createElement('section'))
  part.appendChild(document.createElement('h2')).textContent = name
  return { x, y, g: ctx(mk(CW, CH)), out: ctx(part.appendChild(mk(CW * 3, CH * 3))) }
})

function frame(now: number) {
  const t = now / 1000, at = t % LOOP, shown = Math.min(1, at / IN, (LOOP - at) / OUT)
  for (const { x, y, g, out } of figures) {
    g.drawImage(place().art, OX, OY, CW, CH, 0, 0, CW, CH)
    const moths = [0, 1].map(j => {
      const a = t * (.9 + j * .3) + j * 3.1, px = x + Math.cos(a) * (14 + j * 6), py = y + Math.sin(a) * 8
      return { kind: 'moth', x: px, y: py + k.h * .7, h: k.h, ang: a + Math.PI / 2, hp: k.hp, wings: true, flash: 0, seed: .2 + j * .3 } as Prey
    })
    for (const m of moths) drawPrey(g, m, t, true)
    specks(g, x, y, t, Math.max(0, shown))
    for (const m of moths) drawPrey(g, m, t)
    out.imageSmoothingEnabled = false
    out.drawImage(g.canvas, 0, 0, CW * 3, CH * 3)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
