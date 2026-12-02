import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { FLY } from '../data/dragonfly/flight'
import { cast, PREY } from '../data/enemies/enemies'
import { UI } from '../data/look/palette'
import { drawPrey } from '../world/creatures/draw'
import type { Prey } from '../world/creatures/prey'
import { where } from '../world/place/place'

const { skill } = await import('../ui/shop/skill')

const BW = 176, BH = 112, X = 394, Y = 44, S = 3, LOOP = 5.2 + .4 + 1, BX = 120, BY = 60, CUES = [1.8, 3.4], PALE = '#f6e6b4'
const since = (t: number) => CUES.map(c => t - c).filter(s => s >= 0).pop() ?? -1, count = (t: number) => CUES.filter(c => t >= c).length

const LOOKS: [string, string, (g: Ctx, t: number) => void][] = [
  ['Spark', 'Four pale pixels burst from the bite and are gone in a fifth of a second.', (g, t) => {
    const s = since(t)
    if (s < 0 || s > .18) return
    g.fillStyle = PALE
    for (const [dx, dy] of [[1, -1], [1, 1], [-1, -1], [-1, 1]]) g.fillRect(BX + Math.round(dx * (3 + s * 30)), BY + Math.round(dy * (3 + s * 30)), 1, 1)
  }],
  ['Ring', 'A thin dotted ring widens from the bite and fades.', (g, t) => {
    const s = since(t)
    if (s < 0 || s > .22) return
    const r = 3 + s * 22
    g.fillStyle = PALE
    for (let a = 0; a < 6.28; a += .5) g.fillRect(Math.round(BX + Math.cos(a) * r), Math.round(BY + Math.sin(a) * r * .7), 1, 1)
  }],
  ['Pips', 'Two dots under the prey: one lights on the 2nd bite, both on the 4th, and they stay lit while it is held.', (g, t) => {
    if (t < 1 || t > 5.2) return
    ;[-2, 2].forEach((dx, i) => {
      g.fillStyle = i < count(t) ? UI.gold : UI.dim
      g.fillRect(BX + dx - 1, BY + 9, 2, 2)
    })
  }],
  ['Flash', 'The held prey flashes white for a moment, the same flash as the first catch.', (g, t) => {
    const s = since(t)
    if (s < 0 || s > .08) return
    const kind = cast(where.stage).find(k => PREY[k].zone !== 'swarm')!
    drawPrey(g, { kind, x: BX, y: BY + FLY.height * .7, h: FLY.height, ang: 0, hp: PREY[kind].hp, wings: true, flash: 1, seed: .3 } as Prey, t)
  }],
  ['Twinkle', 'A tiny pale plus twinkles at the corner of the rising number.', (g, t) => {
    const s = since(t)
    if (s < 0 || s > .25) return
    const x = BX + 5, y = Math.round(BY - 20 - s * 22)
    g.fillStyle = PALE
    g.fillRect(x, y - 1, 1, 3)
    g.fillRect(x - 1, y, 3, 1)
  }],
]

const main = document.querySelector('main')!, base = ctx(mk(640, 360))
const figures = LOOKS.map(([name, about, cue], i) => {
  const part = main.appendChild(document.createElement('section')), head = part.appendChild(document.createElement('h2')), no = head.appendChild(document.createElement('b'))
  no.textContent = String(i + 1)
  head.append(name)
  part.appendChild(document.createElement('p')).textContent = about
  return { cue, g: ctx(mk(BW, BH)), out: ctx(part.appendChild(mk(BW * S, BH * S))) }
})

let from = -1
function frame() {
  const now = performance.now() / 1000
  if (from < 0) from = now
  const t = (now - from) % LOOP
  base.clearRect(0, 0, 640, 360)
  skill(base, 'Wing Clip')
  for (const { cue, g, out } of figures) {
    g.clearRect(0, 0, BW, BH)
    g.drawImage(base.canvas, X, Y, BW, BH, 0, 0, BW, BH)
    cue(g, t)
    out.imageSmoothingEnabled = false
    out.drawImage(g.canvas, 0, 0, BW * S, BH * S)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
