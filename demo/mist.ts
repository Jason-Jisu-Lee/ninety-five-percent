import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { PREY } from '../data/enemies/enemies'
import { drawPrey } from '../world/creatures/draw'
import type { Prey } from '../world/creatures/prey'
import { place } from '../world/place/place'

const CW = 264, CH = 150, OX = 30, OY = 190, LOOP = 12, GOLD = '#e8b04a', PINK = '#e58fb0', PALE = '#f6e6b4', SPOTS = [[96, 58], [48, 122]]
const rnd = (n: number) => (Math.sin(n * 127.1) * 43758.5453) % 1, frac = (n: number) => n - Math.floor(n)

function puff(g: Ctx, cx: number, cy: number, r: number, col: string, every: number, shift = 0) {
  g.fillStyle = col
  for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
    if ((x - cx) ** 2 + ((y - cy) * 1.5) ** 2 > r * r) continue
    if (every === 2 ? (x + y + shift) & 1 : (x + shift) % every || y % every) continue
    g.fillRect(x, y, 1, 1)
  }
}

function motes(g: Ctx, cx: number, cy: number, t: number, n: number, reach: number, rise: number) {
  for (let i = 0; i < n; i++) {
    const life = frac(t * (.12 + Math.abs(rnd(i)) * .1) + Math.abs(rnd(i + 9))), a = rnd(i + 3) * 6.283 + t * (.3 + rnd(i + 5) * .4), d = reach * (.25 + .75 * Math.abs(rnd(i + 7)))
    if (life > .85 && i % 3) continue
    g.fillStyle = i % 3 ? i % 2 ? GOLD : PINK : PALE
    g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * .6 - life * rise), 1, 1)
  }
}

function cloud(g: Ctx, cx: number, cy: number, t: number) {
  for (let i = 0; i < 5; i++) puff(g, cx + Math.cos(t * .5 + i * 1.3) * 9, cy + Math.sin(t * .4 + i * 2.1) * 3, 9 + (i % 2) * 3, i % 2 ? PINK : GOLD, 2, i)
  puff(g, cx + Math.sin(t * .7) * 3, cy - 1, 6, PALE, 3)
  motes(g, cx, cy, t, 8, 18, 12)
}

function ring(g: Ctx, cx: number, cy: number, r: number, turn: number, part = 1, col = PALE, gap = 3) {
  const n = Math.round(r * 6.283)
  g.fillStyle = col
  for (let i = 0; i < n * part; i++) if (!((i + Math.floor(turn)) % gap) || gap === 1) g.fillRect(Math.round(cx + Math.sin(i / n * 6.283) * r), Math.round(cy - Math.cos(i / n * 6.283) * r * .6), 1, 1)
}

const LOOKS: [string, string[], (g: Ctx, x: number, y: number, t: number, left: number) => void][] = [
  ['Soft cloud', ['Puffs of gold and pink dither drift over one spot, with a few specks rising out of it.'], (g, x, y, t) => cloud(g, x, y, t)],
  ['Dust in a ring', ['A dotted ring marks the area, the way games mark an area effect. Dust falls slowly inside it.'], (g, x, y, t) => {
    ring(g, x, y, 22, t * 6)
    for (let i = 0; i < 16; i++) {
      const fall = frac(t * .25 + Math.abs(rnd(i))), a = rnd(i + 2) * 6.283, d = 19 * Math.sqrt(Math.abs(rnd(i + 4)))
      g.fillStyle = i % 2 ? GOLD : PINK
      g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d * .6 - 10 + fall * 10), 1, 1 + (i % 3 ? 0 : 1))
    }
  }],
  ['Swirling specks', ['No cloud at all: gold, pink and pale specks circle the spot and twinkle.'], (g, x, y, t) => motes(g, x, y, t, 34, 22, 5)],
  ['Cloud with a timer ring', ['The soft cloud, plus a thin ring that runs down as the time runs out.'], (g, x, y, t, left) => {
    cloud(g, x, y, t)
    ring(g, x, y, 24, 0, left, GOLD, 1)
  }],
  ['Breathing haze', ['A dense gold core inside a thin pink edge. The whole haze swells and shrinks slowly.'], (g, x, y, t) => {
    const r = 20 + Math.sin(t * 1.4) * 2
    puff(g, x, y, r, PINK, 3, Math.floor(t * 2))
    puff(g, x, y, r * .62, GOLD, 2)
    puff(g, x, y - 1, r * .3, PALE, 2, 1)
  }],
]

const main = document.querySelector('main')!, k = PREY.moth
const figures = LOOKS.map(([name, about, draw], i) => {
  const part = main.appendChild(document.createElement('section')), head = part.appendChild(document.createElement('h2')), no = head.appendChild(document.createElement('b'))
  no.textContent = String(i + 1)
  head.append(name)
  for (const line of about) part.appendChild(document.createElement('p')).textContent = line
  return { draw, g: ctx(mk(CW, CH)), out: ctx(part.appendChild(mk(CW * 3, CH * 3))) }
})

function frame(now: number) {
  const t = now / 1000, left = 1 - t % LOOP / LOOP
  for (const { draw, g, out } of figures) {
    g.drawImage(place().art, OX, OY, CW, CH, 0, 0, CW, CH)
    const moths = SPOTS.flatMap(([x, y], s) => [0, 1].map(j => {
      const a = t * (.9 + j * .3) + j * 3.1 + s, px = x + Math.cos(a) * (11 + j * 4), py = y + Math.sin(a) * 6
      return { kind: 'moth', x: px, y: py + k.h * .7, h: k.h, ang: a + Math.PI / 2, hp: k.hp, wings: true, flash: 0, seed: .2 + j * .3 + s * .1 } as Prey
    }))
    for (const m of moths) drawPrey(g, m, t, true)
    for (const [x, y] of SPOTS) draw(g, x, y, t, left)
    for (const m of moths) drawPrey(g, m, t)
    out.imageSmoothingEnabled = false
    out.drawImage(g.canvas, 0, 0, CW * 3, CH * 3)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
