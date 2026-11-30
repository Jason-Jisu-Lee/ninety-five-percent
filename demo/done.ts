import { shade } from '../core/draw/dissolve'
import { clamp } from '../core/math/clamp'
import { grow, own, save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { QUESTS } from '../data/game/quests'
import { LAIR } from '../data/look/lair'
import { UI } from '../data/look/palette'
import { POINTER } from '../data/look/pointer'
import { H, W } from '../data/look/screen'
import { banner } from '../ui/parts/banner'
import { dialog } from '../ui/parts/dialog'
import { box, panel } from '../ui/parts/panel'
import { story } from '../ui/parts/story'
import { text, width } from '../ui/text/text'

const SAY = ["You've completed the demo version", 'Please wait for further updates in early 2027'], OK = 'Got it'
const EVO = QUESTS.findIndex(q => q.kind === 'evolve'), LOOP = 16, BUY = 3, AIM = 1.6, START = .4
const reset = () => Object.assign(save, { quest: EVO, count: 0, blood: 5230, evolved: false })
Object.assign(save, {
  mute: true, fed: true, started: true, told: true, tired: true, bird: true, molted: true, mourned: true, got: 8, far: 2, caught: { fruitfly: 3 },
  levels: { 'Sharp Jaws': 10, 'Strong Heart': 10, 'Long Wings': 10, 'Efficient Lungs': 10, 'Fast Recovery': 3, Dart: 1, Ambush: 1, 'Auto Target': 1, 'Auto Dart': 1, 'Feeding Rest': 1, Dragonfly: 1 },
})
reset()
grow()

const [{ hud }, { render }, { hunt }, { where }, { SPOT }, { shine }, { glow }] = await Promise.all([import('../ui/hud/hud'), import('../world/game/render'), import('../world/hunt/hunt'), import('../world/place/place'), import('../ui/feast/button'), import('../ui/quest/shine'), import('../ui/track/track')])
where.stage = 2

type Design = { name: string; about: string[]; still(t: number): boolean; over(g: Ctx, t: number, dt: number): void; reset?(): void }

const BX = SPOT[0] + 36, BY = SPOT[1], nothing = () => {}

function ribbon(g: Ctx, t: number) {
  const u = t - START, k = clamp(Math.min(u / .25, (7 - u) / .25)), h = Math.round(31 * k), mid = 178
  if (k <= 0) return
  g.globalAlpha = .84
  g.fillStyle = UI.night
  g.fillRect(0, mid - h, W, h * 2)
  g.globalAlpha = 1
  g.fillStyle = UI.gold
  for (const y of [mid - h, mid + h - 1]) g.fillRect(0, y, W, 1)
  if (k < 1) return
  g.globalAlpha = clamp(Math.min((u - .25) / .3, (6.75 - u) / .3))
  text(g, SAY[0], W / 2, mid - 2, UI.gold, 'c', undefined, 2)
  text(g, SAY[1], W / 2, mid + 15, UI.text, 'c')
  g.globalAlpha = 1
}

const CW = Math.max(width(SAY[0]) * 2, width(SAY[1])) + 56, CH = 126, CX = W - CW >> 1, CY = 104, BW = Math.max(54, width(OK) + 14)
function crest(g: Ctx) {
  LAIR.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return
    g.fillStyle = ch === 's' ? '#8f7642' : UI.gold
    for (const x of i ? [W / 2 - i, W / 2 + i] : [W / 2]) g.fillRect(x, CY + 12 + j, 1, 1)
  }))
  text(g, SAY[0], W / 2, CY + 62, UI.gold, 'c', undefined, 2)
}
function card(g: Ctx, t: number) {
  const u = t - START, lit = u > 5.2
  if (u < 0 || u > 5.6) return
  g.globalAlpha = .55 * clamp(u / .2)
  g.fillStyle = UI.night
  g.fillRect(0, 0, W, H)
  g.globalAlpha = 1
  shade.n = 9
  panel(g, CX, CY, CW, CH, UI.gold, UI.panel)
  crest(g)
  g.fillStyle = UI.line
  g.fillRect(CX + 28, CY + 71, CW - 56, 1)
  text(g, SAY[1], W / 2, CY + 88, UI.text, 'c')
  box(g, W - BW >> 1, CY + 100, BW, 15, lit ? UI.border : UI.line, lit ? UI.border : UI.line)
  text(g, OK, W / 2, CY + 111, lit ? UI.panel : UI.text, 'c')
  shine(g, (u - .35) / .55, crest, CX, CW, CY + 10, 56)
}

function plain(): Design {
  const ask = dialog()
  let step = 0
  return {
    name: 'Box with a button', about: ['The same box as the first death and the molt tutorial.', 'The game pauses until the button is clicked. Here it closes by itself after 6 seconds.'],
    still: () => ask.shown(),
    over(g, t) {
      if (t >= START && !step) step = 1, ask.open(SAY, [[OK, nothing]])
      if (t >= 5.6 && step === 1) step = 2, ask.key('ArrowRight')
      if (t >= 6 && step === 2) step = 3, ask.key('Enter')
      ask.draw(g)
    },
    reset() {
      if (ask.shown()) ask.key('Escape')
      step = 0
    },
  }
}

function dark(): Design {
  const tale = story([[SAY[0], 1.4, SAY[1]]], nothing, .7, .7, 6)
  let begun = false
  return {
    name: 'Black screen', about: ['Like the death message: the screen goes black and the lines come one after the other.', 'The game waits behind it, then comes back by itself.'],
    still: () => tale.on(),
    over(g, t, dt) {
      if (t >= START && !begun) begun = true, tale.begin()
      tale.update(dt)
      tale.draw(g)
    },
    reset() {
      tale.skip()
      tale.update(9)
      begun = false
    },
  }
}

const DESIGNS: Design[] = [
  { name: 'Banner', about: ['In the same place and style as "Objective Complete", right after it.', 'Stays 6 seconds. The game keeps running.'], still: () => false, over: (g, t) => t > 3.3 && t < 9.3 && banner(g, SAY[0], [SAY[1]], t - 3.3, 6) },
  { name: 'Ribbon', about: ['A dark band opens across the middle of the screen.', 'Stays about 7 seconds. The game keeps running behind it.'], still: () => false, over: ribbon },
  plain(),
  dark(),
  { name: 'Gold card', about: ['A gold card in the middle with the Lair dragonfly, one glint across it, and the screen dimmed behind.', 'The game pauses until the button is clicked. Here it closes by itself after 6 seconds.'], still: t => t >= START && t < 6, over: card },
]

const main = document.querySelector('main')!
const figures = DESIGNS.map((d, i) => {
  const part = main.appendChild(document.createElement('section')), head = part.appendChild(document.createElement('h2')), no = head.appendChild(document.createElement('b'))
  no.textContent = String(i + 1)
  head.append(d.name)
  for (const line of d.about) part.appendChild(document.createElement('p')).textContent = line
  const sim = hunt()
  Object.assign(hunt(sim).fly, { x: sim.fly.x + 18, y: sim.fly.y + 22 })
  return { d, sim, g: ctx(mk(W, H)), out: ctx(part.appendChild(mk(W * 2, H * 2))), ui: hud(nothing, nothing, nothing, nothing, nothing, nothing, [], nothing), time: i * 7 }
})

let clock = 0, last = performance.now(), bought = false
function hand(g: Ctx, x: number, y: number) {
  POINTER.forEach((row, j) => [...row].forEach((ch, i) => {
    g.fillStyle = ch === '#' ? UI.panel : UI.text
    g.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1)
  }))
}
function frame(now: number) {
  const dt = Math.min(.05, (now - last) / 1000)
  last = now
  clock += dt
  if (clock >= LOOP) {
    ;[clock, bought] = [0, false]
    reset()
    for (const f of figures) f.d.reset?.()
  }
  const t = clock - BUY, e = clamp((clock - AIM + .5) / .5), ease = e * e * (3 - 2 * e), px = 150 + (BX + 2 - 150) * ease, py = 290 + (BY + 3 - 290) * ease
  for (const f of figures) f.ui.hover(clock >= AIM ? BX : 300, clock >= AIM ? BY : 150)
  if (!bought && t >= 0) bought = true, figures[0].ui.click(BX, BY)
  for (const f of figures) {
    const { g, sim, d, out } = f, fade = clamp(clock < .95 ? 1 : Math.max((1.35 - clock) / .4, (clock - LOOP + .4) / .4))
    if (!d.still(t)) sim.step(dt, f.time += dt)
    for (const m of sim.crew) m.health = own('health')
    render(g, sim, f.time, true, null, null, false, -1, false, false)
    f.ui.draw(g, false, sim, 0, 0, 9)
    d.over(g, t, dt)
    if (clock > AIM - .5 && t < .5) hand(g, px, py)
    g.globalAlpha = fade
    g.fillStyle = '#000'
    g.fillRect(0, 0, W, H)
    g.globalAlpha = 1
    out.setTransform(1, 0, 0, 1, 0, 0)
    out.imageSmoothingEnabled = false
    out.drawImage(g.canvas, 0, 0, W * 2, H * 2)
    glow(out, 2, 1 - fade, shade.n)
    shade.n = 0
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
