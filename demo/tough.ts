import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { PREY } from '../data/enemies/enemies'
import { UI } from '../data/look/palette'
import { W } from '../data/look/screen'
import { foe } from '../ui/enemy/card'
import { LIFE } from '../ui/parts/bar'
import { details, DW, type Details } from '../ui/parts/details'
import { box } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { card } from '../ui/wild/card'
import { drawPrey } from '../world/creatures/draw'
import type { Prey } from '../world/creatures/prey'
import { place } from '../world/place/place'

const SAY = 'Too tough for now', WHY = 'Your dragonflies run out of stamina before they can finish it. More damage or stamina will do it'
const CW = 240, CH = 170, K = 2.6, X = W - DW >> 1
const bug = (x: number, y: number): Prey => ({ kind: 'butterfly', x, y: y + PREY.butterfly.h * .7, h: PREY.butterfly.h, ang: 0, hp: PREY.butterfly.hp, wings: true, gold: false, flash: 0, seed: .3 } as Prey)

const at = (crop: number[]) => (tall: number) => [X, crop[1] + (CH - tall >> 1)]
const cardOf = (extra: (d: Details) => Details) => (g: Ctx, t: number, mx: number, my: number, crop: number[]) => {
  drawPrey(g, bug(crop[0] + 10, crop[1] + 30), t)
  details(g, extra(foe('butterfly')), at(crop), mx, my)
}

function nameTag(g: Ctx, p: Prey, lines: string[]) {
  const k = PREY[p.kind], w = Math.max(...lines.map(l => width(l)), width(k.name), 22) + 10, x = Math.round(p.x - w / 2), y = Math.round(p.y - p.h * .7) - 22 - 11 * (lines.length), bx = x + (w - LIFE >> 1), tall = 19 + 11 * lines.length
  box(g, x, y, w, tall, UI.border, UI.panel)
  text(g, k.name, x + w / 2, y + 11, UI.text, 'c')
  g.fillStyle = UI.foe
  g.fillRect(bx, y + 14, LIFE, 2)
  lines.forEach((l, i) => text(g, l, x + w / 2, y + 26 + i * 11, UI.dim, 'c'))
}

const LOOKS: { name: string; say: string; crop: number[]; draw: (g: Ctx, t: number, mx: number, my: number, crop: number[]) => void }[] = [
  { name: 'Now', say: 'The card today: nothing says why your dragonflies leave the Butterfly alone', crop: [200, 95], draw: cardOf(d => d) },
  { name: 'Ability word', say: 'A gold "Too tough" where abilities like "Fights back" go. Point at it to read why', crop: [200, 95], draw: cardOf(d => ({ ...d, skills: [...d.skills, ['Too tough', WHY]] })) },
  { name: 'Warning row', say: '"Too tough for now" as the first row of the card. Point at it to read why', crop: [200, 95], draw: cardOf(d => ({ ...d, rows: [[SAY, '', WHY], ...d.rows] })) },
  { name: 'The numbers', say: 'Two rows to compare: how long it takes to finish, and how long your stamina lasts', crop: [200, 95], draw: cardOf(d => ({ ...d, rows: [...d.rows, ['Time to finish', '35 s', 'Seconds of biting it takes your dragonfly to finish it'], ['Your stamina', '25 s', 'How long your dragonfly can fly and bite before resting']] })) },
  {
    name: 'Name tag line', say: 'When pointing at the prey in the pond, its name tag says "Too tough for now" under the name', crop: [200, 95],
    draw: (g, t, _mx, _my, crop) => {
      const p = bug(crop[0] + 120, crop[1] + 120)
      drawPrey(g, p, t)
      nameTag(g, p, [SAY])
    },
  },
  {
    name: 'Unlock card', say: 'The card that sells it during a run says "Too tough" before you buy it', crop: [400, 190],
    draw: (g) => {
      const w = 62, x = W - 8 - w
      card(g, x - w - 4, w, ['Mutations'], 200, false, false)
      const y = card(g, x, w, ['Butterfly', ''], 200, true, false)
      text(g, 'Too tough', x + (w >> 1), y + 23, UI.dim, 'c')
    },
  },
]

const host = document.querySelector('section')!
const figs = LOOKS.map((look, i) => {
  const fig = host.appendChild(document.createElement('figure')), cv = fig.appendChild(mk(Math.round(CW * K), Math.round(CH * K))), out = ctx(cv), scene = ctx(mk(640, 360))
  out.imageSmoothingEnabled = false
  fig.insertAdjacentHTML('beforeend', `<figcaption><b>${i ? i : ''}</b>${look.name}<i>${look.say}</i></figcaption>`)
  let mx = -1, my = -1
  cv.onmousemove = e => {
    const r = cv.getBoundingClientRect()
    ;[mx, my] = [look.crop[0] + (e.clientX - r.left) / r.width * CW, look.crop[1] + (e.clientY - r.top) / r.height * CH]
  }
  cv.onmouseleave = () => [mx, my] = [-1, -1]
  return (t: number) => {
    scene.drawImage(place().art, 0, 0)
    look.draw(scene, t, mx, my, look.crop)
    out.drawImage(scene.canvas, look.crop[0], look.crop[1], CW, CH, 0, 0, cv.width, cv.height)
  }
})

const tick = () => {
  const t = performance.now() / 1000
  figs.forEach(f => f(t))
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
