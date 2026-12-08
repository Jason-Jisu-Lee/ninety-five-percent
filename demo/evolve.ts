import { dither } from '../core/draw/dither'
import { veil } from '../core/draw/dissolve'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR } from '../data/dragonfly/colors'
import { FLY } from '../data/dragonfly/flight'
import { LAIR } from '../data/look/lair'
import { FOREST as C, ORB, UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { disc } from '../ui/parts/disc'
import { box } from '../ui/parts/panel'
import { story } from '../ui/parts/story'
import { text, width } from '../ui/text/text'
import { SHAPES } from '../world/creatures/shapes'
import { wear } from '../world/dragonfly/sprite/sheet'
import { marsh } from '../world/place/marsh'

const FADES: [string, string][] = [
  ['Hard steps', 'Five jumps, one a second: 20%, 40%, 60%, 80%, black'],
  ['Soft steps', 'The same five levels, each one easing in over 0.4 s'],
  ['Pixel steps', "Five levels of the game's own pixel dissolve, the one the death screen uses"],
]
const PAGES = [['And thus the dragonflies were extinct.', 'But from them came another generation'], ['With new powers']]
const CLICK = 2, GONE = .6, STEPS = 5, DARK = CLICK + GONE, BLACK = DARK + STEPS, SHOP = 3, HT = 15, R = 16
const NOW = [8 + ((width('Return to Lair') + 10 | 1) >> 1), H - 8 - R], LEFT = 14, UP = 4
const art = marsh(47).art, main = document.querySelector('main')!, fly = wear(COLOR), n = DF.flapFrames, clamp = (v: number) => Math.min(1, Math.max(0, v))

function figure(title: string, about: string, w: number, h: number, k: number) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  const c = sec.appendChild(mk(w, h))
  Object.assign(c.style, { width: w * k + 'px', height: h * k + 'px' })
  return ctx(c)
}

function bug(g: Ctx, x: number, y: number, ang: number, t: number, seed: number, shadow: boolean) {
  const c = Math.cos(ang), s = Math.sin(ang), x0 = x + (shadow ? HT * .45 : 0), y0 = y - (shadow ? 0 : HT * .7)
  SHAPES.cicada((a: number, cc: number, col: string, thin?: boolean) => {
    const px = Math.round(x0 + c * a - s * cc), py = Math.round(y0 + s * a + c * cc)
    if (shadow && !dither(px, py, thin ? .25 : .5)) return
    g.fillStyle = shadow ? C.deep : col
    g.fillRect(px, py, 1, 1)
  }, .725 + .275 * Math.sin((t * 14 + seed) * 6.283), t + seed * 9, undefined, 0, undefined)
}

function hunt(g: Ctx, st: number) {
  const bugs = [0, 1, 2].map(i => {
    const cx = [330, 430, 520][i], cy = [215, 170, 290][i], a = st * .5 + i, b = st * .7 + i * 2
    return { x: cx + 40 * Math.sin(a), y: cy + 25 * Math.sin(b), ang: Math.atan2(17.5 * Math.cos(b), 20 * Math.cos(a)) }
  })
  for (const sh of [true, false]) for (const p of bugs) bug(g, p.x, p.y, p.ang, st, p.x % 1, sh)
  for (const i of [0, 1]) {
    const a = st * .6 + i * 3, x = 300 + 130 * Math.cos(a), y = 210 + 70 * Math.sin(a), ang = Math.atan2(70 * Math.cos(a), -130 * Math.sin(a))
    const head = ((Math.round(ang / (2 * Math.PI) * DF.headings) % DF.headings) + DF.headings) % DF.headings
    const [spr, sh] = fly(head, Math.floor(st * FLY.beat * n) % n), half = spr.width >> 1
    g.drawImage(sh, Math.round(x + HT * .45) - half, Math.round(y) - half)
    g.drawImage(spr, Math.round(x) - half, Math.round(y - HT * .7) - half)
  }
}

function badge(g: Ctx, cx: number, cy: number, hot: boolean) {
  disc(g, cx, cy, R, hot ? UI.gold : UI.line)
  LAIR.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return
    g.fillStyle = ch === 's' ? '#a8a294' : hot ? UI.gold : UI.text
    for (const x of i ? [cx - i, cx + i] : [cx]) g.fillRect(x, cy - 11 + j, 1, 1)
  }))
}

function evolve(g: Ctx, cx: number, cy: number, hot: boolean) {
  disc(g, cx, cy, R, hot ? UI.gold : UI.rare)
  g.fillStyle = hot ? UI.gold : UI.rare
  for (const dy of [-7, -1, 5]) for (let i = 0; i <= 5; i++) for (const s of i ? [-1, 1] : [1]) g.fillRect(cx + s * i, cy + dy + i, 1, 2)
}

function hud(g: Ctx, a: number, [lx, ly]: number[], hot: boolean, both = true) {
  if (a <= 0) return
  g.globalAlpha = a
  g.fillStyle = ORB['#']
  g.fillRect(14, 11, 4, 6)
  g.fillRect(13, 12, 6, 4)
  text(g, '48,250', 23, 18, UI.text, undefined, UI.panel)
  text(g, 'Evolve', W - 7, 38, UI.text, 'r', UI.panel)
  text(g, '???', W - 7, 51, UI.gold, 'r', UI.panel)
  ;[['Hornet', '4500'], ['Stag Beetle', '7000']].forEach(([name, cost], i) => {
    const x = W - 186 + i * 92
    box(g, x, H - 30, 86, 26, i ? UI.line : UI.gold, UI.panel)
    text(g, name, x + 43, H - 19, i ? UI.dim : UI.gold, 'c')
    text(g, cost, x + 43, H - 8, i ? UI.dim : UI.text, 'c')
  })
  badge(g, lx, ly, false)
  if (both) evolve(g, lx + R * 2 + 6, ly, hot)
  g.globalAlpha = 1
}

function pointer(g: Ctx, x: number, y: number, down: boolean) {
  const rows = ['#', '##', '#o#', '#oo#', '#ooo#', '#oooo#', '#ooooo#', '#oo###', '#o#', '##']
  rows.forEach((r, j) => [...r].forEach((ch, i) => {
    g.fillStyle = ch === '#' ? UI.panel : down ? UI.gold : UI.text
    g.fillRect(x + i, y + j, 1, 1)
  }))
}

const SPOT = [NOW[0] - LEFT, NOW[1] - UP]

function show(g: Ctx, opt: number) {
  let t = 0, told = false, end = -1
  const words = story(PAGES, () => end = t, 0, 0)
  return (dt: number) => {
    t += dt
    if (t >= BLACK && !told) told = true, words.begin()
    words.update(dt)
    const shop = end >= 0
    if (shop && t > end + SHOP) [t, told, end] = [0, false, -1]
    g.globalAlpha = 1
    g.drawImage(art, 0, 0)
    hunt(g, t)
    hud(g, 1 - clamp((t - CLICK) / GONE), SPOT, t > CLICK - .5)
    if (t < CLICK + .3) pointer(g, Math.round(SPOT[0] + R * 2 + 8 + 60 * clamp(1 - t / 1.5)), Math.round(SPOT[1] + 2 + 40 * clamp(1 - t / 1.5)), t > CLICK && t < CLICK + .15)
    const u = t - DARK, step = Math.floor(u), level = u < 0 ? 0 : clamp((opt === 1 ? step + clamp((u - step) / .4) : step + 1) / STEPS)
    if (opt === 2) level > 0 && veil(g, level)
    else {
      g.globalAlpha = level
      g.fillStyle = '#000'
      g.fillRect(0, 0, W, H)
      g.globalAlpha = 1
    }
    words.draw(g)
    if (shop) {
      g.fillStyle = '#000'
      g.fillRect(0, 0, W, H)
      box(g, 120, 60, 400, 240, UI.rare, UI.panel)
      text(g, 'Evolution shop', W / 2, 180, UI.rare, 'c', undefined, 2)
      text(g, 'not designed yet', W / 2, 200, UI.dim, 'c')
    }
  }
}

main.insertAdjacentHTML('beforeend', `<section><h2>Lair button place</h2><p>Left: where it is now. Right: ${LEFT} px left and ${UP} px up, with the Evolve button beside it (its icon is a stand-in). Bottom left corner at 4x.</p><p>Your measures in pixels: a Fruit Fly is about 3 long and 5 across the wings, so "a Fruit Fly up" is ${UP} px. A Bumblebee is about 11 across the wings, so "1.3 Bumblebees left" is ${LEFT} px.</p></section>`)
const spots = [NOW, SPOT].map((_, i) => figure(i ? `<b>2</b>Moved` : `<b>1</b>Now`, i ? `${LEFT} px left, ${UP} px up` : 'No change', 150, 70, 4))
spots.forEach(s => s.canvas.parentElement!.classList.add('c'))

main.insertAdjacentHTML('beforeend', `<section><h2>Evolve: 3 fades</h2><p>Each plays the whole thing: a pointer clicks Evolve, everything on screen but the hunt fades away, the hunt goes on while the screen darkens in five steps, one a second, then the words, then the Evolution shop. The words show only on the first Evolution. Clicks do nothing here.</p></section>`)
const shows = FADES.map(([name, about], i) => show(figure(`<b>${i + 1}</b>${name}`, about, W, H, 2), i))

const still = new URLSearchParams(location.search).get('t')
let last = 0

function frame(ms: number) {
  const dt = last ? Math.min(.1, (ms - last) / 1000) : 0
  last = ms
  spots.forEach((g, i) => {
    g.drawImage(art, 0, H - 70, 150, 70, 0, 0, 150, 70)
    g.setTransform(1, 0, 0, 1, 0, 70 - H)
    hud(g, 1, i ? SPOT : NOW, false, !!i)
    g.setTransform(1, 0, 0, 1, 0, 0)
  })
  if (!still) shows.forEach(s => s(dt))
  requestAnimationFrame(frame)
}
if (still) for (let t = 0; t < +still; t += 1 / 60) shows.forEach(s => s(1 / 60))
requestAnimationFrame(frame)
