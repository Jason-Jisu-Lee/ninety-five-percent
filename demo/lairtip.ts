import { shade } from '../core/draw/dissolve'
import { clamp } from '../core/math/clamp'
import { grow, own, save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { QUESTS } from '../data/game/quests'
import { LAIR } from '../data/look/lair'
import { UI } from '../data/look/palette'
import { POINTER } from '../data/look/pointer'
import { H, W } from '../data/look/screen'
import { brackets, pulse } from '../ui/parts/brackets'
import { dialog } from '../ui/parts/dialog'
import { box, panel } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'

const SAY = ['Click the Lair button to take a look inside', 'Some upgrades require other upgrades first'], OK = 'Got it'
const HATCH = QUESTS.findIndex(q => q.kind === 'hatch'), LOOP = 16, TIP = 5
Object.assign(save, {
  mute: true, fed: true, started: true, told: true, tired: true, bird: false, molted: false, mourned: false, got: 0, far: 1, caught: { fruitfly: 40, moth: 12, mayfly: 6 },
  levels: { 'Sharp Jaws': 5, 'Long Wings': 4, 'Efficient Lungs': 4, 'Fast Recovery': 1, Dart: 1, Ambush: 1, 'Auto Target': 1, Refuel: 1 },
  quest: HATCH, count: 0, blood: 64,
})
grow()

const [{ hud }, { render }, { hunt }, { SPOT }, { glow }] = await Promise.all([import('../ui/hud/hud'), import('../world/game/render'), import('../world/hunt/hunt'), import('../ui/feast/button'), import('../ui/track/track')])

const [CX, CY, R] = SPOT, RING = [CX - R - 2, CY - R - 2, R * 2 + 5, R * 2 + 5], nothing = () => {}, BW = Math.max(54, width(OK) + 14), WIDE = Math.max(...SAY.map(width))
type Design = { name: string; about: string[]; still(t: number): boolean; over(g: Ctx, t: number): void; aim(t: number): number[] | null; reset?(): void }

function button(g: Ctx, x: number, y: number, lit: boolean) {
  box(g, x, y, BW, 15, lit ? UI.border : UI.line, lit ? UI.border : UI.line)
  text(g, OK, x + BW / 2, y + 11, lit ? UI.panel : UI.text, 'c')
}

function crest(g: Ctx, cx: number, top: number) {
  LAIR.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return
    g.fillStyle = ch === 's' ? '#8f7642' : UI.gold
    for (const x of i ? [cx - i, cx + i] : [cx]) g.fillRect(x, top + j, 1, 1)
  }))
}

function boxed(): Design {
  const ask = dialog(), by = 240 + SAY.length * 12 + 36 - 21
  let step = 0
  return {
    name: 'Box with a button', about: ['The same box as the first death and the molt tutorial.', 'The game pauses until "Got it" is clicked.'],
    still: () => ask.shown(),
    over(g, t) {
      if (t >= TIP && !step) step = 1, ask.open(SAY, [[OK, nothing]])
      if (t >= 9.6 && step === 1) step = 2, ask.hover(W / 2, by + 7)
      if (t >= 10.2 && step === 2) step = 3, ask.key('Enter')
      ask.draw(g)
    },
    aim: t => t > 8.6 && t < 10.6 ? [W / 2 + 4, by + 8, 8.6] : null,
    reset() {
      if (ask.shown()) ask.key('Escape')
      step = 0
    },
  }
}

function bubble(): Design {
  const w = WIDE + 16, h = SAY.length * 12 + 9, x = 6, y = CY - R - 14 - h
  return {
    name: 'Callout on the button', about: ['A speech bubble points at the Lair button, and brackets pulse around it.', 'The game keeps running. It closes when the button is used, or after 12 seconds.'],
    still: () => false,
    over(g, t) {
      const u = t - TIP, a = clamp(Math.min(u / .2, (5.8 - u) / .2))
      if (a <= 0) return
      g.globalAlpha = a
      brackets(g, RING, pulse(u))
      panel(g, x, y, w, h, UI.gold, UI.panel)
      g.fillStyle = UI.gold
      for (let i = 0; i < 5; i++) g.fillRect(CX - 4 + i, y + h + i - 1, 9 - i * 2, 1)
      g.fillStyle = UI.panel
      for (let i = 0; i < 4; i++) g.fillRect(CX - 3 + i, y + h + i - 1, 7 - i * 2, 1)
      SAY.forEach((l, i) => text(g, l, x + 8, y + 14 + i * 12, UI.text))
      g.globalAlpha = 1
    },
    aim: t => t > 9 && t < 11.2 ? [CX + 2, CY + 3, 9] : null,
  }
}

function spotlight(): Design {
  const tx = CX + R + 34, ty = CY - 64
  let shut = false
  return {
    name: 'Spotlight', about: ['The screen dims except a circle around the Lair button, with the words beside it.', 'The game pauses until "Got it" is clicked.'],
    still: t => t >= TIP && !shut,
    over(g, t) {
      const u = t - TIP
      if (t >= 10.2) shut = true
      if (u < 0 || shut) return
      const hole = Math.round(R + 8 + 60 * (1 - clamp(u / .45)) ** 2)
      g.globalAlpha = .72 * clamp(u / .3)
      g.fillStyle = UI.night
      for (let y = 0; y < H; y++) {
        const d = y - CY, half = Math.abs(d) < hole ? Math.round(Math.sqrt(hole * hole - d * d)) : -1
        if (half < 0) g.fillRect(0, y, W, 1)
        else g.fillRect(0, y, CX - half, 1), g.fillRect(CX + half, y, W - CX - half, 1)
      }
      g.globalAlpha = clamp((u - .3) / .3)
      SAY.forEach((l, i) => text(g, l, tx, ty + i * 14, UI.text, undefined, UI.panel))
      button(g, tx, ty + SAY.length * 14 + 2, t > 9.6)
      g.globalAlpha = 1
    },
    aim: t => t > 8.6 && t < 10.6 ? [tx + BW / 2, ty + SAY.length * 14 + 10, 8.6] : null,
    reset: () => void (shut = false),
  }
}

function toast(): Design {
  const w = WIDE + 40, h = SAY.length * 12 + 14, y = 64, STAY = 8
  return {
    name: 'Tip at the side', about: ['A small panel slides in from the left under the lifeblood counter, with the Lair mark in it.', 'The game keeps running. A thin bar runs down and it slides away after 8 seconds.'],
    still: () => false,
    over(g, t) {
      const u = t - TIP
      if (u < 0 || u > STAY + .3) return
      const k = Math.min(clamp(u / .3), clamp((STAY + .3 - u) / .3)), x = Math.round(-w + (w + 6) * (1 - (1 - k) ** 3))
      panel(g, x, y, w, h, UI.faint, UI.panel)
      crest(g, x + 15, y + 6)
      SAY.forEach((l, i) => text(g, l, x + 30, y + 14 + i * 12, UI.text))
      g.fillStyle = UI.gold
      g.fillRect(x + 4, y + h - 3, Math.round((w - 8) * clamp(1 - u / STAY)), 1)
    },
    aim: () => null,
  }
}

function strip(): Design {
  const h = SAY.length * 12 + 7, bw = WIDE + 24, STAY = 8
  return {
    name: 'Line at the bottom', about: ['The same gray box as "Something big is out there", at the bottom middle, and the words type in.', 'Brackets pulse around the Lair button. The game keeps running; it fades after 8 seconds.'],
    still: () => false,
    over(g, t) {
      const u = t - TIP, a = clamp(Math.min(u / .15, (STAY - u) / .4))
      if (a <= 0) return
      g.globalAlpha = a
      brackets(g, RING, pulse(u))
      g.globalAlpha = a * .7
      g.fillStyle = '#000'
      g.fillRect(W - bw >> 1, H - 10 - h, bw, h)
      g.globalAlpha = a
      let left = Math.floor(u / 1.6 * SAY.join('').length)
      SAY.forEach((l, i) => {
        text(g, l.slice(0, Math.max(0, left)), W - WIDE >> 1, H - 10 - h + 12 + i * 12, UI.text)
        left -= l.length
      })
      g.globalAlpha = 1
    },
    aim: () => null,
  }
}

const DESIGNS = [boxed(), bubble(), spotlight(), toast(), strip()]
const main = document.querySelector('main')!
const figures = DESIGNS.map((d, i) => {
  const part = main.appendChild(document.createElement('section')), head = part.appendChild(document.createElement('h2')), no = head.appendChild(document.createElement('b'))
  no.textContent = String(i + 1)
  head.append(d.name)
  for (const line of d.about) part.appendChild(document.createElement('p')).textContent = line
  return { d, sim: hunt(), g: ctx(mk(W, H)), out: ctx(part.appendChild(mk(W * 2, H * 2))), ui: hud(nothing, nothing, nothing, nothing, nothing, nothing, [], nothing), time: i * 7 }
})

function hand(g: Ctx, x: number, y: number) {
  POINTER.forEach((row, j) => [...row].forEach((ch, i) => {
    g.fillStyle = ch === '#' ? UI.panel : UI.text
    g.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1)
  }))
}

let clock = 0, last = performance.now()
const from = [300, 200]
function frame(now: number) {
  const dt = Math.min(.05, (now - last) / 1000)
  last = now
  clock += dt
  if (clock >= LOOP) {
    clock = 0
    for (const f of figures) f.d.reset?.()
  }
  for (const f of figures) {
    const { g, sim, d, out } = f, fade = clamp(Math.max((.4 - clock) / .4, (clock - LOOP + .4) / .4)), to = d.aim(clock)
    if (!d.still(clock)) sim.step(dt, f.time += dt)
    for (const m of sim.crew) m.health = own('health')
    const e = to ? clamp((clock - to[2]) / .8) : 0, s = e * e * (3 - 2 * e), px = to ? from[0] + (to[0] - from[0]) * s : 999, py = to ? from[1] + (to[1] - from[1]) * s : 999
    f.ui.hover(px, py)
    render(g, sim, f.time, true, null, null, false, -1, false, false)
    f.ui.draw(g, false, sim, 0, 0, clock)
    d.over(g, clock)
    if (to) hand(g, px, py)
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
