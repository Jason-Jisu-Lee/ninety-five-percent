import { dither } from '../core/draw/dither'
import { blend, ctx, mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR } from '../data/dragonfly/colors'
import { FLY } from '../data/dragonfly/flight'
import { FOREST as C, UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { brackets, pulse } from '../ui/parts/brackets'
import { box } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { SHAPES } from '../world/creatures/shapes'
import { wear } from '../world/dragonfly/sprite/sheet'
import { marsh } from '../world/place/marsh'

const TIERS: [name: string, col: string, size: number][] = [['Giant', '#5aa0ff', 1.5], ['Elder', '#b678ff', 1.75], ['Ancient', UI.rare, 2]]
const LOOKS: [string, string][] = [
  ['Size only', 'Bigger, and the name tag in its color'],
  ['Size and drifting specks', 'Bigger, with specks of its color drifting up off it'],
  ['Size and a tinted body', 'Bigger, its body washed 30% toward its color'],
]
const INTROS: [string, string][] = [
  ['Spotlight', 'The game stops, the screen goes dark except around the Giant Cicada, and a box explains'],
  ['Title', 'The game stops, the name shows big at the top in its color, brackets pulse on it'],
  ['Card', 'The game stops and a card shows the Giant Cicada up close, with the three kinds in their colors'],
]
const LINES = ['Any prey can be born a special kind', 'There are three kinds: Giant, Elder and Ancient', 'Each is rarer and stronger than the last', 'They pay far more lifeblood', 'Auto Target never picks them', "Mark them with 'A'"]
const LOOP = 18, RISE = 3, UP = 4.2, STOP = 4.7, GO = 12.5, CLICK = 11.8, E = { x: 226, y: 124 }, HT = 15, DIRT = ['#b08a5a', '#4a3826', '#d2b48a']
const art = marsh(47).art, main = document.querySelector('main')!, tints = new Map<string, string>()
const frac = (n: number) => n - Math.floor(n), clamp = (v: number) => Math.min(1, Math.max(0, v))

function bug(g: Ctx, x: number, y: number, h: number, ang: number, t: number, seed: number, tier: number, look: number, shadow: boolean, grow = 1) {
  const sc = (tier < 0 ? 1 : TIERS[tier][2]) * grow, b = Math.max(1, Math.ceil(sc)), c = Math.cos(ang), s = Math.sin(ang)
  const x0 = x + (shadow ? h * .45 : 0), y0 = y - (shadow ? 0 : h * .7), fold = .725 + .275 * Math.sin((t * 14 + seed) * 6.283)
  const pen = (a: number, cc: number, col: string, thin?: boolean) => {
    const px = Math.round(x0 + (c * a - s * cc) * sc - (b - 1) / 2), py = Math.round(y0 + (s * a + c * cc) * sc - (b - 1) / 2)
    if (shadow) {
      g.fillStyle = C.deep
      for (let i = 0; i < b; i++) for (let j = 0; j < b; j++) if (dither(px + i, py + j, thin ? .25 : .5)) g.fillRect(px + i, py + j, 1, 1)
      return
    }
    g.fillStyle = look === 2 && tier >= 0 ? tints.get(col + tier) ?? tints.set(col + tier, blend(col, TIERS[tier][1], .3)).get(col + tier)! : col
    g.fillRect(px, py, b, b)
  }
  SHAPES.cicada(pen, h < 6 ? .45 : fold, t + seed * 9, undefined, 0, undefined)
}

function specks(g: Ctx, x: number, y: number, t: number, seed: number, tier: number) {
  const sc = TIERS[tier][2]
  g.fillStyle = TIERS[tier][1]
  for (let i = 0; i < 7; i++) {
    const u = t * .8 + i / 7 + seed, age = frac(u), n = Math.floor(u) * 7 + i
    g.globalAlpha = .9 * (1 - age)
    g.fillRect(Math.round(x + (frac(Math.sin(n) * 43758.5) - .5) * 10 * sc), Math.round(y - HT * .7 - 3 * sc - age * 10), 1, 1)
  }
  g.globalAlpha = 1
}

function tag(g: Ctx, name: string, col: string, x: number, y: number) {
  const w = Math.max(width(name), 22) + 10, bx = Math.round(x - w / 2), lx = bx + (w - 20 >> 1)
  box(g, bx, y, w, 19, UI.border, UI.panel)
  text(g, name, bx + w / 2, y + 11, col, 'c')
  g.fillStyle = UI.foe
  g.fillRect(lx, y + 14, 20, 2)
}

function special(g: Ctx, x: number, y: number, t: number, seed: number, tier: number, look: number, grow = 1, h = HT) {
  bug(g, x, y, h, -Math.PI / 2 + .25 * Math.sin(t * .7 + seed), t, seed, tier, look, true, grow)
  bug(g, x, y, h, -Math.PI / 2 + .25 * Math.sin(t * .7 + seed), t, seed, tier, look, false, grow)
  if (look === 1 && tier >= 0) specks(g, x, y, t, seed, tier)
}

function figure(title: string, about: string, w: number, h: number, k: number) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  const c = sec.appendChild(mk(w, h))
  Object.assign(c.style, { width: w * k + 'px', height: h * k + 'px' })
  return ctx(c)
}

main.insertAdjacentHTML('beforeend', '<section><h2>Looks: 3 options</h2><p>Each picture: a normal Cicada, then Giant, Elder and Ancient, hovering over the Marsh at 4x.</p></section>')
const looks = LOOKS.map(([name, about], i) => figure(`<b>${i + 1}</b>${name}`, about, 320, 110, 4))

function lineup(g: Ctx, t: number, look: number) {
  g.drawImage(art, 70, 70, 320, 110, 0, 0, 320, 110)
  ;[-1, 0, 1, 2].forEach((tier, i) => {
    const x = [30, 104, 186, 274][i], y = 88 + Math.round(Math.sin(t * 1.3 + i) * 2), sc = tier < 0 ? 1 : TIERS[tier][2]
    special(g, x, y, t, i * .37, tier, look)
    tag(g, tier < 0 ? 'Cicada' : `${TIERS[tier][0]} Cicada`, tier < 0 ? UI.text : TIERS[tier][1], x, Math.round(y - HT * .7 - 6 * sc - 23))
  })
}

main.insertAdjacentHTML('beforeend', `<section><h2>Introduction: 3 options</h2><p>Each loops ${LOOP} s: the objective "Kill 1 Giant Cicada" is up, the Giant Cicada climbs out of the mud, the game stops for the tutorial, a pointer clicks Got it, the hunt goes on.</p><p>In the game it comes 10 s after the objective shows; here after ${RISE} s. Words are my drafts.</p></section>`)
const intros = INTROS.map(([name, about], i) => figure(`<b>${i + 1}</b>${name}`, about, W, H, 2))

const fly = wear(COLOR), n = DF.flapFrames

function hunt(g: Ctx, st: number) {
  const bugs = [0, 1, 2].map(i => {
    const cx = [330, 470, 520][i], cy = [215, 160, 290][i], a = st * .5 + i, b = st * .7 + i * 2
    return { x: cx + 40 * Math.sin(a), y: cy + 25 * Math.sin(b), ang: Math.atan2(17.5 * Math.cos(b), 20 * Math.cos(a)) }
  })
  for (const p of bugs) bug(g, p.x, p.y, HT, p.ang, st, p.x % 1, -1, 0, true)
  for (const p of bugs) bug(g, p.x, p.y, HT, p.ang, st, p.x % 1, -1, 0, false)
  for (const i of [0, 1]) {
    const a = st * .6 + i * 3, x = 300 + 130 * Math.cos(a), y = 210 + 70 * Math.sin(a), ang = Math.atan2(70 * Math.cos(a), -130 * Math.sin(a))
    const head = ((Math.round(ang / (2 * Math.PI) * DF.headings) % DF.headings) + DF.headings) % DF.headings
    const [spr, sh] = fly(head, Math.floor(st * FLY.beat * n) % n), half = spr.width >> 1
    g.drawImage(sh, Math.round(x + HT * .45) - half, Math.round(y) - half)
    g.drawImage(spr, Math.round(x) - half, Math.round(y - HT * .7) - half)
  }
}

function dirt(g: Ctx, u: number) {
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * 6.283 + Math.sin(i * 9) * .3, v = 14 + 10 * frac(Math.sin(i * 13) * 999), age = u - RISE - .1 * frac(i * .37)
    if (age < 0 || age > .9) continue
    g.globalAlpha = 1 - age / .9
    g.fillStyle = DIRT[i % 3]
    g.fillRect(Math.round(E.x + Math.cos(a) * v * age * 1.6), Math.round(E.y + Math.sin(a) * v * age * .8 - 18 * age + 22 * age * age), 1, 1)
  }
  g.globalAlpha = 1
}

function button(g: Ctx, x: number, y: number, hot: boolean) {
  const w = 54
  box(g, x - w / 2, y, w, 15, hot ? UI.border : UI.line, hot ? UI.border : UI.line)
  text(g, 'Got it', x, y + 11, hot ? UI.panel : UI.text, 'c')
  return [x - w / 2, y, w, 15]
}

function sheet(g: Ctx, x: number, y: number, w: number, h: number) {
  g.globalAlpha = .9
  g.fillStyle = UI.panel
  g.fillRect(x + 2, y, w - 4, h)
  for (const i of [0, 1]) for (const e of [x + i, x + w - 1 - i]) g.fillRect(e, y + 2 - i, 1, h - 4 + 2 * i)
  g.globalAlpha = 1
  g.fillStyle = UI.dim
  g.fillRect(x + 1, y, w - 2, 1)
}

function pointer(g: Ctx, x: number, y: number, down: boolean) {
  const rows = ['#', '##', '#o#', '#oo#', '#ooo#', '#oooo#', '#ooooo#', '#oo###', '#o#', '##']
  rows.forEach((r, j) => [...r].forEach((ch, i) => {
    g.fillStyle = ch === '#' ? UI.panel : down ? UI.gold : UI.text
    g.fillRect(x + i, y + j, 1, 1)
  }))
}

const shade = ctx(mk(W, H)), zoom = ctx(mk(60, 50))

function intro(g: Ctx, t: number, opt: number) {
  const u = t % LOOP, st = u < STOP ? u : u < GO ? STOP : u - (GO - STOP), on = u >= STOP && u < GO, a = clamp((u - STOP) / .3)
  g.drawImage(art, 0, 0)
  const gx = E.x + (st > UP ? 20 * Math.sin((st - UP) * .6) : 0), gy = E.y + (st > UP ? 8 * Math.sin((st - UP) * .9) : 0)
  if (u >= RISE) {
    const k = clamp((st - RISE) / (UP - RISE))
    special(g, gx, gy, st, .2, 0, 0, .75 + .25 * k, k < 1 ? 1 + 14 * k : HT)
    if (u < RISE + 1.2) dirt(g, u)
  }
  else if (u > RISE - .8) {
    g.fillStyle = DIRT[1]
    for (let i = 0; i < 5; i++) g.fillRect(Math.round(E.x - 4 + i * 2 + Math.sin(u * 40 + i) * 1), E.y + (i & 1), 1, 1)
  }
  hunt(g, st)
  g.globalAlpha = clamp(u / .3)
  text(g, 'Kill 1 Giant Cicada', W - 7, 38, UI.text, 'r', UI.panel)
  text(g, '???', W - 7, 51, UI.gold, 'r', UI.panel)
  g.globalAlpha = 1
  const px = u < 9.5 ? 520 : u < 11 ? 520 + (W / 2 - 520) * clamp((u - 9.5) / 1.3) : W / 2
  let hit: number[] = []
  if (on) {
    const sc = TIERS[0][2], top = Math.round(gy - HT * .7 - 6 * sc - 23)
    if (opt === 0) {
      shade.clearRect(0, 0, W, H)
      shade.fillStyle = `rgba(10,19,18,${.72 * a})`
      shade.fillRect(0, 0, W, H)
      shade.globalCompositeOperation = 'destination-out'
      shade.beginPath()
      shade.arc(gx, gy - 14, 40, 0, 6.283)
      shade.fill()
      shade.globalCompositeOperation = 'source-over'
      g.drawImage(shade.canvas, 0, 0)
      tag(g, 'Giant Cicada', TIERS[0][1], gx, top)
      g.globalAlpha = a
      const bw = Math.max(...LINES.map(width)) + 24, bx = W - bw >> 1, by = 176, bh = LINES.length * 12 + 40
      sheet(g, bx, by, bw, bh)
      LINES.forEach((l, i) => text(g, l, W / 2, by + 15 + i * 12, UI.text, 'c'))
      hit = button(g, W / 2, by + bh - 21, u > CLICK - .4)
    }
    if (opt === 1) {
      g.globalAlpha = .45 * a
      g.fillStyle = UI.night
      g.fillRect(0, 0, W, H)
      g.globalAlpha = a
      tag(g, 'Giant Cicada', TIERS[0][1], gx, top - 8)
      brackets(g, [Math.round(gx - 12), Math.round(gy - 24), 24, 22], pulse(u - STOP))
      text(g, 'Giant Cicada', W / 2, 150, TIERS[0][1], 'c', UI.panel, 2)
      LINES.forEach((l, i) => text(g, l, W / 2, 168 + i * 12, UI.text, 'c', UI.panel))
      hit = button(g, W / 2, 168 + LINES.length * 12 + 4, u > CLICK - .4)
    }
    if (opt === 2) {
      g.globalAlpha = .7 * a
      g.fillStyle = UI.night
      g.fillRect(0, 0, W, H)
      g.globalAlpha = a
      const cw = 300, ch = 226, cx = W - cw >> 1, cy = 60
      sheet(g, cx, cy, cw, ch)
      text(g, 'Giant Cicada', W / 2, cy + 16, TIERS[0][1], 'c')
      zoom.clearRect(0, 0, 60, 50)
      zoom.drawImage(art, E.x - 30, E.y - 34, 60, 50, 0, 0, 60, 50)
      special(zoom, 30, 40, st, .2, 0, 0)
      g.imageSmoothingEnabled = false
      g.drawImage(zoom.canvas, cx + 14, cy + 26, 120, 100)
      TIERS.forEach(([name, col, size], i) => {
        const ry = cy + 46 + i * 30
        bug(g, cx + 170, ry + 8, 0, -Math.PI / 2, st, i, i, 0, false)
        text(g, name, cx + 196, ry + 4, col)
        text(g, `x${size} size`, cx + 196, ry + 15, UI.dim)
      })
      LINES.slice(3).forEach((l, i) => text(g, l, W / 2, cy + 158 + i * 12, UI.text, 'c'))
      text(g, LINES[0], W / 2, cy + 146, UI.text, 'c')
      hit = button(g, W / 2, cy + ch - 24, u > CLICK - .4)
    }
    g.globalAlpha = 1
  }
  const [, by, , bh] = hit.length ? hit : [W / 2, 260, 0, 0]
  const py = u < 9.5 ? 300 : u < 11 ? 300 + (by + bh / 2 - 300) * clamp((u - 9.5) / 1.3) : by + bh / 2
  if (u > STOP && u < GO + 1.5) pointer(g, Math.round(u < GO ? px : W / 2 + (u - GO) * 60), Math.round(u < GO ? py : by + bh / 2 + (u - GO) * 30), u > CLICK && u < CLICK + .15)
}

const still = new URLSearchParams(location.search).get('t')

function frame(ms: number) {
  const t = still ? +still : ms / 1000
  looks.forEach((g, i) => lineup(g, t, i))
  intros.forEach((g, i) => intro(g, t, i))
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
