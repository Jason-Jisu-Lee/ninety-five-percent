import { dither } from '../core/draw/dither'
import { blend, ctx, mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR } from '../data/dragonfly/colors'
import { FLY } from '../data/dragonfly/flight'
import { FOREST as C, UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { box } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { SHAPES } from '../world/creatures/shapes'
import { wear } from '../world/dragonfly/sprite/sheet'
import { marsh } from '../world/place/marsh'

const TIERS: [name: string, col: string, size: number][] = [['Giant', '#5aa0ff', 1.5], ['Elder', '#b678ff', 1.75], ['Ancient', UI.rare, 2]]
const LINES = ['You will sometimes encounter rare prey.', 'They pay far more LB, but are stronger.', 'They can only be manually targeted.', 'But beware...'], PAY = [5, 12, 30]
const LOOP = 18, RISE = 3, UP = 4.2, STOP = 4.7, GO = 12.5, CLICK = 11.8, END = { x: 565, y: 132 }, HT = 15, LIGHT = 24
const art = marsh(47).art, main = document.querySelector('main')!, tints = new Map<string, string>()
const frac = (n: number) => n - Math.floor(n), clamp = (v: number) => Math.min(1, Math.max(0, v))

function bug(g: Ctx, x: number, y: number, h: number, ang: number, t: number, seed: number, tier: number, shadow: boolean) {
  const sc = tier < 0 ? 1 : TIERS[tier][2], b = Math.max(1, Math.ceil(sc)), c = Math.cos(ang), s = Math.sin(ang)
  const x0 = x + (shadow ? h * .45 : 0), y0 = y - (shadow ? 0 : h * .7), fold = .725 + .275 * Math.sin((t * 14 + seed) * 6.283)
  const pen = (a: number, cc: number, col: string, thin?: boolean) => {
    const px = Math.round(x0 + (c * a - s * cc) * sc - (b - 1) / 2), py = Math.round(y0 + (s * a + c * cc) * sc - (b - 1) / 2)
    if (shadow) {
      g.fillStyle = C.deep
      for (let i = 0; i < b; i++) for (let j = 0; j < b; j++) if (dither(px + i, py + j, thin ? .25 : .5)) g.fillRect(px + i, py + j, 1, 1)
      return
    }
    g.fillStyle = tier >= 0 ? tints.get(col + tier) ?? tints.set(col + tier, blend(col, TIERS[tier][1], .3)).get(col + tier)! : col
    g.fillRect(px, py, b, b)
  }
  SHAPES.cicada(pen, fold, t + seed * 9, undefined, 0, undefined)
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

function special(g: Ctx, x: number, y: number, t: number, seed: number, tier: number, ang = -Math.PI / 2 + .25 * Math.sin(t * .7 + seed)) {
  bug(g, x, y, HT, ang, t, seed, tier, true)
  bug(g, x, y, HT, ang, t, seed, tier, false)
  if (tier >= 0) specks(g, x, y, t, seed, tier)
}

function figure(title: string, about: string, w: number, h: number, k: number) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  const c = sec.appendChild(mk(w, h))
  Object.assign(c.style, { width: w * k + 'px', height: h * k + 'px' })
  return ctx(c)
}

const look = figure('Look: size, tinted body and drifting specks', 'A normal Cicada, then Giant, Elder and Ancient, hovering over the Marsh at 4x.', 320, 110, 4)

function lineup(g: Ctx, t: number) {
  g.drawImage(art, 70, 70, 320, 110, 0, 0, 320, 110)
  ;[-1, 0, 1, 2].forEach((tier, i) => {
    const x = [30, 104, 186, 274][i], y = 88 + Math.round(Math.sin(t * 1.3 + i) * 2), sc = tier < 0 ? 1 : TIERS[tier][2]
    special(g, x, y, t, i * .37, tier)
    tag(g, tier < 0 ? 'Cicada' : `${TIERS[tier][0]} Cicada`, tier < 0 ? UI.text : TIERS[tier][1], x, Math.round(y - HT * .7 - 6 * sc - 23))
  })
}

const show = figure('Introduction: card with a spotlight', `Loops ${LOOP} s: "Kill 1 Giant Cicada" is up, the Giant Cicada flies in from the right, the game stops, a spotlight holds it and a line ties it to the card, a pointer clicks Got it, the hunt goes on. In the game it comes 10 s after the objective shows; here after ${RISE} s. Words are my drafts.`, W, H, 2)

const fly = wear(COLOR), n = DF.flapFrames

function hunt(g: Ctx, st: number) {
  const bugs = [0, 1, 2].map(i => {
    const cx = [330, 430, 520][i], cy = [215, 170, 290][i], a = st * .5 + i, b = st * .7 + i * 2
    return { x: cx + 40 * Math.sin(a), y: cy + 25 * Math.sin(b), ang: Math.atan2(17.5 * Math.cos(b), 20 * Math.cos(a)) }
  })
  for (const p of bugs) bug(g, p.x, p.y, HT, p.ang, st, p.x % 1, -1, true)
  for (const p of bugs) bug(g, p.x, p.y, HT, p.ang, st, p.x % 1, -1, false)
  for (const i of [0, 1]) {
    const a = st * .6 + i * 3, x = 300 + 130 * Math.cos(a), y = 210 + 70 * Math.sin(a), ang = Math.atan2(70 * Math.cos(a), -130 * Math.sin(a))
    const head = ((Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings) + DF.headings) % DF.headings
    const [spr, sh] = fly(head, Math.floor(st * FLY.beat * n) % n), half = spr.width >> 1
    g.drawImage(sh, Math.round(x + HT * .45) - half, Math.round(y) - half)
    g.drawImage(spr, Math.round(x) - half, Math.round(y - HT * .7) - half)
  }
}

function button(g: Ctx, x: number, y: number, hot: boolean) {
  const w = 54
  box(g, x - w / 2, y, w, 15, hot ? UI.border : UI.line, hot ? UI.border : UI.line)
  text(g, 'Got it', x, y + 11, hot ? UI.panel : UI.text, 'c')
  return [x - w / 2, y, w, 15]
}

function sheet(g: Ctx, x: number, y: number, w: number, h: number) {
  g.globalAlpha = .9 * g.globalAlpha
  g.fillStyle = UI.panel
  g.fillRect(x + 2, y, w - 4, h)
  for (const i of [0, 1]) for (const e of [x + i, x + w - 1 - i]) g.fillRect(e, y + 2 - i, 1, h - 4 + 2 * i)
  g.globalAlpha /= .9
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

function line(g: Ctx, x0: number, y0: number, x1: number, y1: number) {
  for (let i = 0, k = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); i <= k; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / k), Math.round(y0 + (y1 - y0) * i / k), 1, 1)
}

const shade = ctx(mk(W, H)), zoom = ctx(mk(60, 50))

function intro(g: Ctx, t: number) {
  const u = t % LOOP, st = u < STOP ? u : u < GO ? STOP : u - (GO - STOP), on = u >= STOP && u < GO, a = clamp((u - STOP) / .3)
  g.drawImage(art, 0, 0)
  const k = clamp((st - RISE) / (UP - RISE)), ease = 1 - (1 - k) ** 2, turn = clamp((st - UP) / .5)
  const gx = END.x + (W + 30 - END.x) * (1 - ease) + (st > UP ? 14 * Math.sin((st - UP) * .6) : 0), gy = END.y + 18 * (1 - ease) + (st > UP ? 6 * Math.sin((st - UP) * .9) : 0)
  hunt(g, st)
  if (u >= RISE) special(g, gx, gy, st, .2, 0, Math.PI + (-Math.PI / 2 + .25 * Math.sin(st * .7 + .2) - Math.PI) * turn)
  g.globalAlpha = clamp(u / .3)
  text(g, 'Kill 1 Giant Cicada', W - 7, 38, UI.text, 'r', UI.panel)
  text(g, '???', W - 7, 51, UI.gold, 'r', UI.panel)
  g.globalAlpha = 1
  let hit: number[] = []
  if (on) {
    const cy0 = Math.round(gy - HT * .5), cw = 280, ch = 212, cx = W - cw >> 1, cy = H - ch >> 1
    shade.clearRect(0, 0, W, H)
    shade.fillStyle = `rgba(10,19,18,${.72 * a})`
    shade.fillRect(0, 0, W, H)
    shade.globalCompositeOperation = 'destination-out'
    shade.beginPath()
    shade.arc(gx, cy0, LIGHT, 0, 6.283)
    shade.fill()
    shade.globalCompositeOperation = 'source-over'
    g.drawImage(shade.canvas, 0, 0)
    g.globalAlpha = a
    const ax = cx + cw, ay = Math.max(cy + 12, Math.min(cy + ch - 12, cy0)), d = Math.hypot(gx - ax, cy0 - ay)
    g.fillStyle = TIERS[0][1]
    line(g, ax, ay, gx - (gx - ax) * (LIGHT + 2) / d, cy0 - (cy0 - ay) * (LIGHT + 2) / d)
    shade.clearRect(0, 0, W, H)
    shade.strokeStyle = TIERS[0][1]
    shade.beginPath()
    shade.arc(Math.round(gx) + .5, cy0 + .5, LIGHT + 1, 0, 6.283)
    shade.stroke()
    g.drawImage(shade.canvas, 0, 0)
    sheet(g, cx, cy, cw, ch)
    text(g, 'Rare Prey', W / 2, cy + 16, UI.gold, 'c')
    zoom.clearRect(0, 0, 60, 50)
    zoom.drawImage(art, Math.round(gx) - 30, Math.round(gy) - 34, 60, 50, 0, 0, 60, 50)
    special(zoom, 30, 40, st, .2, 0)
    g.imageSmoothingEnabled = false
    g.drawImage(zoom.canvas, cx + 14, cy + 26, 120, 100)
    TIERS.forEach(([name, col], i) => {
      const ry = cy + 36 + i * 30
      bug(g, cx + 166, ry + 8, 0, -Math.PI / 2, st, i, i, false)
      text(g, name, cx + 192, ry + 4, col)
      text(g, `x${PAY[i]} LB`, cx + 192, ry + 15, UI.dim)
    })
    LINES.forEach((l, i) => text(g, l, W / 2, cy + 140 + i * 12, UI.text, 'c'))
    hit = button(g, W / 2, cy + ch - 22, u > CLICK - .4)
    g.globalAlpha = 1
  }
  const [, by, , bh] = hit.length ? hit : [W / 2, 260, 0, 0], px = u < 9.5 ? 520 : u < 11 ? 520 + (W / 2 - 520) * clamp((u - 9.5) / 1.3) : W / 2
  const py = u < 9.5 ? 300 : u < 11 ? 300 + (by + bh / 2 - 300) * clamp((u - 9.5) / 1.3) : by + bh / 2
  if (u > STOP && u < GO + 1.5) pointer(g, Math.round(u < GO ? px : W / 2 + (u - GO) * 60), Math.round(u < GO ? py : by + bh / 2 + (u - GO) * 30), u > CLICK && u < CLICK + .15)
}

const still = new URLSearchParams(location.search).get('t')

function frame(ms: number) {
  const t = still ? +still : ms / 1000
  lineup(look, t)
  intro(show, t)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
