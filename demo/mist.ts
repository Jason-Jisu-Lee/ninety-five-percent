import { shade } from '../core/draw/dissolve'
import { clamp } from '../core/math/clamp'
import { grow, own, save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { PREY, type Kind } from '../data/enemies/enemies'
import { QUESTS } from '../data/game/quests'
import { UI } from '../data/look/palette'
import { POINTER } from '../data/look/pointer'
import { H, W } from '../data/look/screen'
import { disc } from '../ui/parts/disc'
import { note } from '../ui/parts/note'
import { box, panel } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { drawPrey } from '../world/creatures/draw'
import type { Prey } from '../world/creatures/prey'

Object.assign(save, {
  mute: true, fed: true, started: true, told: true, tired: true, bird: false, molted: false, mourned: false, looked: true, got: 3, far: 1, caught: { fruitfly: 40, moth: 12, mayfly: 6 },
  levels: { 'Sharp Jaws': 5, 'Long Wings': 4, 'Efficient Lungs': 4, 'Fast Recovery': 1, Dart: 1, Ambush: 1, 'Auto Target': 1, Refuel: 1 },
  quest: QUESTS.findIndex(q => q.kind === 'hatch') + 1, count: 0, blood: 164,
})
grow()

const [{ hud }, { render }, { hunt }, { SPOT }, { SLOTS }, { glow }] = await Promise.all([import('../ui/hud/hud'), import('../world/game/render'), import('../world/hunt/hunt'), import('../ui/feast/button'), import('../ui/wild/next'), import('../ui/track/track')])

const LOOP = 16, REACH = 22 * Math.sqrt(1.5), SPECKS = 51, GOLD = '#e8b04a', PINK = '#e58fb0', PALE = '#f6e6b4', AT = [356, 176], PICK = 'moth' as Kind, nothing = () => {}
const OPEN = 2.3, CHOSE = 3.9, PLACED = 6.4, FLY = 2.2
const ICON = ['....w..g.....', '..g....p..w..', '.....g...g...', '.p..w.g.w..p.', '...g.p.p.g...', '.w.g.wgw.g.w.', '...g.p.p.g...', '.p..w.g.w..p.', '.....g...g...', '..w....p..g..', '.....g..w....']
const INK: Record<string, string> = { g: GOLD, p: PINK, w: PALE }
const rnd = (n: number) => (Math.sin(n * 127.1) * 43758.5453) % 1, frac = (n: number) => n - Math.floor(n)
const smooth = (u: number) => (u = clamp(u)) * u * (3 - 2 * u)

function icon(g: Ctx, x: number, y: number, dim: boolean) {
  g.globalAlpha = dim ? .35 : 1
  ICON.forEach((row, j) => [...row].forEach((ch, i) => {
    if (INK[ch]) g.fillStyle = INK[ch], g.fillRect(x + i, y + j, 1, 1)
  }))
  g.globalAlpha = 1
}

function specks(g: Ctx, cx: number, cy: number, t: number, shown: number, faint = 1) {
  for (let i = 0; i < SPECKS; i++) {
    if (rnd(i + 11) * .5 + .5 > shown) continue
    const life = frac(t * (.12 + Math.abs(rnd(i)) * .1) + Math.abs(rnd(i + 9))), a = rnd(i + 3) * 6.283 + t * (.3 + rnd(i + 5) * .4), d = REACH * (.25 + .75 * Math.abs(rnd(i + 7)))
    if (life > .85 && i % 3) continue
    g.globalAlpha = faint
    g.fillStyle = i % 3 ? i % 2 ? GOLD : PINK : PALE
    g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * .6 - life * 5), 1, 1)
  }
  g.globalAlpha = 1
}

function ring(g: Ctx, cx: number, cy: number, t: number) {
  const n = Math.round(REACH * 6.283)
  g.fillStyle = PALE
  for (let i = 0; i < n; i++) if ((i + Math.floor(t * 8)) % 3 === 0) g.fillRect(Math.round(cx + Math.sin(i / n * 6.283) * REACH), Math.round(cy - Math.cos(i / n * 6.283) * REACH * .6), 1, 1)
}

type Step = { x: number; y: number; open: boolean; aim: boolean; used: boolean; over: number }
type Design = {
  name: string; about: string[]; button: number[]; rows(kinds: Kind[]): number[][]
  draw(g: Ctx, s: Step, kinds: Kind[], t: number): void; aim(g: Ctx, x: number, y: number, t: number): void
}

const nameOf = (k: Kind) => PREY[k].name, LW = Math.max(...Object.values(PREY).map(p => width(p.name))) + 12

function rowList(): Design {
  const bx = 24 + width(String(save.blood)) + width('+99') + 10 + 19, by = 7
  return {
    name: 'In the ability row', about: ['A box at the end of the top left row, beside Dart, with a swirl of specks on it.', 'The prey list drops below it. While aiming, a dotted ring shows the area.'],
    button: [bx, by, 17, 17],
    rows: kinds => kinds.map((_, i) => [bx, by + 20 + i * 13, LW, 13]),
    draw(g, s, kinds) {
      box(g, bx, by, 17, 17, s.over === -1 && !s.used ? UI.border : UI.line, UI.panel)
      icon(g, bx + 2, by + 3, s.used)
      if (s.over === -1 && !s.open && !s.aim) note(g, ['Nectar Mist'], bx, by + 20)
      if (!s.open) return
      panel(g, bx, by + 19, LW, kinds.length * 13 + 3, UI.faint, UI.panel)
      kinds.forEach((k, i) => text(g, nameOf(k), bx + 6, by + 31 + i * 13, s.over === i ? UI.gold : UI.text))
    },
    aim: (g, x, y, t) => ring(g, x, y, t),
  }
}

function lairSide(): Design {
  const [cx, cy, r] = SPOT, mx = cx + r + 14, my = cy + 4, TILE = 26
  return {
    name: 'Beside the Lair badge', about: ['A small round button to the right of the Lair badge.', 'The prey open as a row of tiles above it. While aiming, faint specks show the area.'],
    button: [mx - 11, my - 11, 22, 22],
    rows: kinds => kinds.map((_, i) => [mx - 11 + i * (TILE + 3), my - 16 - TILE, TILE, TILE]),
    draw(g, s, kinds, t) {
      disc(g, mx, my, 10, s.over === -1 && !s.used ? UI.gold : UI.line)
      icon(g, mx - 6, my - 5, s.used)
      if (s.over === -1 && !s.open && !s.aim) note(g, ['Nectar Mist'], mx - 11, my - 15, false, true)
      if (!s.open) return
      kinds.forEach((k, i) => {
        const x = mx - 11 + i * (TILE + 3), y = my - 16 - TILE
        panel(g, x, y, TILE, TILE, s.over === i ? UI.gold : UI.line, UI.panel)
        const p = PREY[k], scale = Math.min(1, 18 / p.h)
        g.save()
        g.translate(x + TILE / 2, y + TILE / 2 + 2)
        g.scale(scale, scale)
        drawPrey(g, { kind: k, x: 0, y: p.h * .35, h: p.h, ang: -Math.PI / 2, hp: p.hp, wings: true, flash: 0, seed: .3 } as Prey, t)
        g.restore()
      })
      if (s.over >= 0) note(g, [nameOf(kinds[s.over])], mx - 11 + s.over * (TILE + 3), my - 19 - TILE, false, true)
    },
    aim: (g, x, y, t) => specks(g, x, y, t, 1, .45),
  }
}

function cardSide(): Design {
  const [sx] = SLOTS, w = LW + 6, x = sx - w - 6, peek = 28
  return {
    name: 'A card beside the unlock cards', about: ['A card in the bottom right row, left of the unlock cards, in the same style.', 'It rises into a list of the prey. While aiming, a dotted ring shows the area.'],
    button: [x, H - peek, w, peek],
    rows: kinds => kinds.map((_, i) => [x, H - peek - kinds.length * 13 - 6 + i * 13, w, 13]),
    draw(g, s, kinds) {
      const hot = s.over === -1 && !s.used, tall = s.open ? peek + kinds.length * 13 + 6 : peek, y = H - tall
      panel(g, x, y - +hot * 4, w, tall + 10, s.used ? UI.line : hot ? UI.text : UI.gold, UI.night)
      icon(g, x + (w >> 1) - 6, H - peek + 4 - +hot * 4, s.used)
      text(g, 'Nectar Mist', x + (w >> 1), H - 6 - +hot * 4, s.used ? UI.dim : UI.gold, 'c')
      if (!s.open) return
      kinds.forEach((k, i) => text(g, nameOf(k), x + (w >> 1), H - peek - kinds.length * 13 + 4 + i * 13, s.over === i ? UI.gold : UI.text, 'c'))
    },
    aim: (g, x, y, t) => ring(g, x, y, t),
  }
}

function hand(g: Ctx, x: number, y: number) {
  POINTER.forEach((row, j) => [...row].forEach((ch, i) => {
    g.fillStyle = ch === '#' ? UI.panel : UI.text
    g.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1)
  }))
}

function path(d: Design, kinds: Kind[], t: number) {
  const b = d.button, r = d.rows(kinds)[Math.max(0, kinds.indexOf(PICK))], keys: number[][] = [[0, 300, 210], [.8, 300, 210], [1.8, b[0] + b[2] / 2, b[1] + b[3] / 2], [OPEN + .6, b[0] + b[2] / 2, b[1] + b[3] / 2], [CHOSE - .3, r[0] + r[2] / 2, r[1] + r[3] / 2], [CHOSE + .2, r[0] + r[2] / 2, r[1] + r[3] / 2], [PLACED - .3, AT[0], AT[1]], [PLACED + 1, AT[0], AT[1]], [PLACED + 2.2, 470, 250], [LOOP, 470, 250]]
  const i = keys.findIndex(k => k[0] > t) - 1, a = keys[Math.max(0, i)], z = keys[Math.max(1, i + 1)], u = smooth((t - a[0]) / (z[0] - a[0] || 1))
  return [a[1] + (z[1] - a[1]) * u, a[2] + (z[2] - a[2]) * u]
}

const inside = (r: number[], x: number, y: number) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]
const DESIGNS = [rowList(), lairSide(), cardSide()]
const main = document.querySelector('main')!
const figures = DESIGNS.map((d, i) => {
  const part = main.appendChild(document.createElement('section')), head = part.appendChild(document.createElement('h2')), no = head.appendChild(document.createElement('b'))
  no.textContent = String(i + 1)
  head.append(d.name)
  for (const line of d.about) part.appendChild(document.createElement('p')).textContent = line
  return { d, sim: hunt(), g: ctx(mk(W, H)), out: ctx(part.appendChild(mk(W * 2, H * 2))), ui: hud(nothing, nothing, nothing, nothing, nothing, [], nothing), time: i * 7 }
})

function lured(g: Ctx, t: number, shadow: boolean) {
  const u = t - PLACED, k = PREY[PICK]
  for (const j of [0, 1]) {
    const a = t * (.9 + j * .3) + j * 3.1, ox = AT[0] + Math.cos(a) * (14 + j * 6), oy = AT[1] + Math.sin(a) * 8, sx = j ? W + 20 : -20, sy = j ? 120 : 260
    const e = smooth(u / FLY), x = sx + (ox - sx) * e, y = sy + (oy - sy) * e, ang = e < 1 ? Math.atan2(oy - sy, ox - sx) : a + Math.PI / 2
    drawPrey(g, { kind: PICK, x, y: y + k.h * .7, h: k.h, ang, hp: k.hp, wings: true, flash: 0, seed: .2 + j * .3 } as Prey, t, shadow)
  }
}

let clock = 0, last = performance.now()
function frame(now: number) {
  const dt = Math.min(.05, (now - last) / 1000)
  last = now
  clock = (clock + dt) % LOOP
  for (const f of figures) {
    const { g, sim, d, out } = f, fade = clamp(Math.max((.4 - clock) / .4, (clock - LOOP + .4) / .4))
    sim.step(dt, f.time += dt)
    for (const m of sim.crew) m.health = own('health')
    const kinds = [...new Set(sim.prey.list.map(p => p.kind))].sort((a, b) => Object.keys(PREY).indexOf(a) - Object.keys(PREY).indexOf(b)) as Kind[]
    const [px, py] = path(d, kinds, clock), open = clock >= OPEN && clock < CHOSE, aim = clock >= CHOSE && clock < PLACED, used = clock >= PLACED
    const rows = d.rows(kinds), over = inside(d.button, px, py) ? -1 : open ? rows.findIndex(r => inside(r, px, py)) : -2
    f.ui.hover(px, py)
    render(g, sim, f.time, true, null, null, false, -1, false, false)
    if (used) lured(g, clock, true)
    if (used) specks(g, AT[0], AT[1], clock, smooth((clock - PLACED) / .6))
    if (used) lured(g, clock, false)
    f.ui.draw(g, false, sim, 0, 0, 9)
    d.draw(g, { x: px, y: py, open, aim, used, over }, kinds, clock)
    if (aim) d.aim(g, px, py, clock)
    hand(g, px, py)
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
