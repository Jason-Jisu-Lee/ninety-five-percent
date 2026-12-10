import { short } from '../core/math/num'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR } from '../data/dragonfly/colors'
import list from '../data/lair/list.json'
import { REQUIRES } from '../data/lair/open'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { blood } from '../ui/blood/blood'
import { nav } from '../ui/nav/nav'
import { smooth } from '../ui/nav/smooth'
import { badge } from '../ui/parts/badge'
import { frame } from '../ui/parts/frame'
import { icon, orb } from '../ui/parts/icons'
import { box } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { wrap } from '../ui/text/wrap'
import { card } from '../ui/wild/card'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'

type Item = { name: string; text: string; cost: number[] }

const main = document.querySelector('main')!, LB = 1250, CW = 66, CX = W - 8 - CW * 2 - 4, bar = nav([0, 0, 0, 0].map(() => () => {})), fly = wear(COLOR)
const TABS = list.filter(c => c.side === 'Lair').map(c => ({ name: c.name, items: c.items.filter(i => i.tier === 1 && !i.off) as Item[] }))
const LV: Record<string, number> = { 'Sharp Jaws': 5, 'Long Wings': 3, 'Efficient Lungs': 2, Dart: 1, Ambush: 1 }
const cost = (it: Item) => it.cost[LV[it.name] ?? 0], can = (it: Item) => cost(it) <= LB, say = (it: Item) => it.text.replace(/[[\]{}]/g, '').replace(/^manual\. /, '')
const A = TABS[0].items, HOT = A[2]

function pane(g: Ctx, x: number, y: number, w: number, h: number, edge: string = UI.border) {
  g.fillStyle = edge
  g.fillRect(x, y, w, h)
  g.clearRect(x + 1, y + 1, w - 2, h - 2)
  g.drawImage(place().art, x + 1, y + 1, w - 2, h - 2, x + 1, y + 1, w - 2, h - 2)
  g.globalAlpha = .9
  g.fillStyle = UI.night
  g.fillRect(x + 1, y + 1, w - 2, h - 2)
  g.globalAlpha = 1
}

function row(g: Ctx, it: Item, x: number, y: number, w: number, hot = it === HOT) {
  const c = cost(it), p = short(c ?? 0)
  frame(g, x, y, w, 17, hot)
  badge(g, it.name, x + 3, y + 2)
  text(g, it.name, x + 20, y + 12, c === undefined ? UI.dim : hot ? UI.gold : UI.text)
  if (c === undefined) return
  text(g, p, x + w - 5, y + 12, can(it) ? UI.text : UI.dim, 'r')
  orb(g, x + w - 10 - width(p), y + 8, can(it) ? '' : UI.dim)
}

function cell(g: Ctx, it: Item, x: number, y: number, hot = it === HOT) {
  box(g, x, y, 17, 17, hot ? UI.gold : cost(it) === undefined ? UI.accent : can(it) ? UI.border : UI.line, UI.panel)
  g.globalAlpha = can(it) || cost(it) === undefined ? 1 : .4
  badge(g, it.name, x + 2, y + 2)
  g.globalAlpha = 1
}

function about(g: Ctx | null, it: Item, x: number, y: number, w: number) {
  const lines = wrap(say(it), w), c = cost(it)
  if (!g) return 30 + lines.length * 11
  text(g, it.name, x, y, UI.gold)
  lines.forEach((l, i) => text(g, l, x, y + 13 + i * 11, UI.text))
  if (c !== undefined) orb(g, x + 2, y + 21 + lines.length * 11), text(g, short(c), x + 8, y + 25 + lines.length * 11, can(it) ? UI.text : UI.dim)
  return 30 + lines.length * 11
}

function tip(g: Ctx, it: Item, x: number, y: number, w = 170) {
  pane(g, x, y, w, about(null, it, 0, 0, w - 14) + 10, UI.faint)
  about(g, it, x + 7, y + 14, w - 14)
}

function rail(g: Ctx, x: number, y: number, step: number, on = 0) {
  TABS.forEach((t, i) => {
    if (i === on) g.fillStyle = UI.gold, g.fillRect(x - 5, y + i * step - 10, 2, 13)
    text(g, t.name, x, y + i * step, i === on ? UI.gold : UI.dim)
  })
}

function close(g: Ctx, x: number, y: number) {
  box(g, x, y, 11, 11, UI.border, UI.panel)
  icon(g, 'x', x + 3, y + 3, UI.text)
}

function figure(title: string, about: string, hud = true, cards = true) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  const c = sec.appendChild(mk(W * 2, H * 2)), g = ctx(c)
  g.scale(2, 2)
  g.imageSmoothingEnabled = false
  g.drawImage(place().art, 0, 0)
  for (const [x, y, ang] of [[392, 150, .4], [468, 226, 2.4]]) {
    const head = ((Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings) + DF.headings) % DF.headings, [spr, sh] = fly(head, 0), half = spr.width >> 1
    g.drawImage(sh, x + 7 - half, y - half)
    g.drawImage(spr, x - half, y - 10 - half)
  }
  if (!hud) return g
  const edge = blood(g, LB, false, false) + width('+99') + 10
  box(g, edge, 7, 17, 17, UI.line, UI.panel)
  badge(g, 'Dart', edge + 2, 9)
  text(g, 'Learn Auto-Target from the Lair', W - 8, 41, UI.text, 'r', UI.panel)
  text(g, '(Costs 25 lifeblood)', W - 8, 53, UI.text, 'r', UI.panel)
  text(g, '+125', W - 8, 66, UI.gold, 'r', UI.panel)
  orb(g, W - 14 - width('+125'), 62, '', UI.panel)
  bar.draw(g, false, false)
  smooth(g)
  if (!cards) return g
  card(g, CX, CW, ['Ladybug'], 200, true, false)
  card(g, CX + CW + 4, CW, [], 350, false, false)
  return g
}

const a = figure('<b>1</b>Left drawer', 'A panel slides in from the left edge: categories down its side, the list beside them, the description beside the row you point at. A tab on its edge opens and shuts it. Covers the left 43% of the hunt.')
pane(a, 0, 28, 276, 332)
rail(a, 10, 50, 18)
a.fillStyle = UI.line
a.fillRect(66, 34, 1, 320)
A.forEach((it, i) => row(a, it, 72, 38 + i * 19, 198))
tip(a, HOT, 280, 38 + 2 * 19)
pane(a, 275, 176, 11, 36)
;[0, 1, 2].forEach(i => (a.fillStyle = UI.text, a.fillRect(281 - i, 191 + i, 1, 5 - 2 * i)))

const b = figure('<b>2</b>Bottom shelf', 'A strip along the bottom: categories at its left, upgrades as cards in a row, arrows for more. The description shows above the card you point at. Covers the bottom quarter, left of the prey cards.')
pane(b, 0, 268, 494, 92)
rail(b, 10, 288, 15)
b.fillStyle = UI.line
b.fillRect(64, 274, 1, 80)
A.slice(0, 5).forEach((it, i) => {
  const x = 70 + i * 80, hot = it === HOT, c = cost(it), p = short(c ?? 0)
  frame(b, x, 274, 76, 80, hot)
  badge(b, it.name, x + 31, 280)
  wrap(it.name, 70).forEach((l, k) => text(b, l, x + 38, 307 + k * 11, hot ? UI.gold : UI.text, 'c'))
  if (c === undefined) return
  text(b, p, x + 38 + (width(p) + 8 >> 1), 347, can(it) ? UI.text : UI.dim, 'r')
  orb(b, x + 38 + (width(p) + 8 >> 1) - width(p) - 5, 343, can(it) ? '' : UI.dim)
})
;[0, 1, 2].forEach(i => (b.fillStyle = UI.text, b.fillRect(478 + i, 309 + i, 1, 5 - 2 * i)))
tip(b, HOT, 70 + 2 * 80, 268 - about(null, HOT, 0, 0, 156) - 14)

const c = figure('<b>3</b>Window', 'The Lair as a window in the middle of the screen: categories, list and description side by side, the hunt visible around it. Closes with the X or Esc.')
pane(c, 40, 46, 446, 268)
text(c, 'Lair', 52, 70, UI.gold, undefined, undefined, 2)
close(c, 468, 53)
rail(c, 58, 100, 18)
c.fillStyle = UI.line
for (const x of [114, 320]) c.fillRect(x, 82, 1, 224)
A.forEach((it, i) => row(c, it, 122, 84 + i * 19, 192))
about(c, HOT, 328, 98, 150)

const d = figure('<b>4</b>The Lair as it is, over the hunt', 'The full Lair screen, slightly see-through, with the hunt running under it. The only design that keeps the stat table and the ability animations at their size. Hides the whole hunt screen while open.', false)
d.globalAlpha = .84
d.fillStyle = UI.night
d.fillRect(0, 0, W, H)
d.globalAlpha = 1
text(d, 'Lair', 32, 52, UI.gold, undefined, undefined, 3)
TABS.forEach((t, i) => (i || (d.fillStyle = UI.gold, d.fillRect(32, 76, 2, 14)), text(d, t.name, 42, 86 + i * 24, i ? UI.dim : UI.text)))
d.fillStyle = UI.line
for (const x of [110, 340]) d.fillRect(x, 28, 1, 304)
A.forEach((it, i) => row(d, it, 126, 64 + i * 24, 196))
about(d, HOT, 356, 178, 250)
orb(d, 35, 315)
text(d, String(LB), 43, 322, UI.text, undefined, undefined, 2)
frame(d, 512, 312, 96, 20, false)
text(d, 'Continue', 560, 326, UI.text, 'c')

const e = figure('<b>5</b>Icon grid', 'Every upgrade as an icon, one row per category, under the lifeblood. Bright border = can buy, dim = too expensive, green = owned. Name, description and price show on the icon you point at. The smallest footprint that still shows everything at once.')
const EW = 58 + Math.max(...TABS.map(t => t.items.length)) * 19
pane(e, 6, 30, EW, TABS.length * 21 + 7)
TABS.forEach((t, j) => {
  text(e, t.name, 12, 47 + j * 21, UI.dim)
  t.items.forEach((it, i) => cell(e, it, 60 + i * 19, 35 + j * 21))
})
tip(e, HOT, 60 + 2 * 19, 40 + TABS.length * 21)

const f = figure('<b>6</b>Always-open column', 'A narrow column that never closes, down the left edge: category icons on top, then icon and price per upgrade. Names and descriptions show on hover. Nothing to open; the hunt loses a strip for good.')
pane(f, 0, 28, 104, 332)
TABS.forEach((t, i) => (box(f, 3 + i * 20, 32, 18, 17, i ? UI.line : UI.gold, UI.panel), badge(f, t.items[0].name, 5 + i * 20, 34)))
A.forEach((it, i) => {
  const y = 54 + i * 19, p = short(cost(it) ?? 0), hot = it === HOT
  frame(f, 3, y, 98, 17, hot)
  badge(f, it.name, 6, y + 2)
  if (cost(it) === undefined) return void text(f, 'Owned', 96, y + 12, UI.dim, 'r')
  text(f, p, 96, y + 12, can(it) ? UI.text : UI.dim, 'r')
  orb(f, 91 - width(p), y + 8, can(it) ? '' : UI.dim)
})
tip(f, HOT, 108, 54 + 2 * 19)

const h = figure('<b>7</b>Dropdown, list and page', 'The same shape as the Information box: a new icon in the top bar drops a box with categories on the left and the list on the right. One look for both boxes. Covers the objective while open.', true, false)
box(h, W - 109, 8, 17, 17, UI.gold, UI.panel)
text(h, 'L', W - 100, 21, UI.gold, 'c')
pane(h, 234, 28, 400, A.length * 19 + 14, UI.gold)
rail(h, 247, 47, 16)
h.fillStyle = UI.line
h.fillRect(322, 34, 1, A.length * 19 + 2)
A.forEach((it, i) => row(h, it, 330, 36 + i * 19, 192))
about(h, HOT, 530, 50, 98)

const k = figure('<b>8</b>Category bar', 'Five category buttons sit where the Lair button was. A click opens that category as a list above it; the description shows beside the row. Only one list is ever open.')
let kx = 8
TABS.forEach((t, i) => {
  const w = width(t.name) + 12
  box(k, kx, 338, w, 17, i ? UI.line : UI.gold, UI.panel)
  text(k, t.name, kx + w / 2, 350, i ? UI.text : UI.gold, 'c')
  kx += w + 3
})
pane(k, 8, 334 - A.length * 19 - 6, 204, A.length * 19 + 6)
A.forEach((it, i) => row(k, it, 12, 332 - A.length * 19 + i * 19, 196))
tip(k, HOT, 216, 332 - A.length * 19 + 2 * 19)

const m = figure('<b>9</b>Buy next cards', 'Three cards at the bottom left, the same look as the prey cards: the cheapest upgrades you can afford right now. One click buys; the next one slides in. "All" opens the full Lair. Fast, but it picks for you.')
const NEXT = TABS.flatMap(t => t.items).filter(it => cost(it) !== undefined && can(it)).sort((p, q) => cost(p) - cost(q)).slice(0, 3)
NEXT.forEach((it, i) => card(m, 8 + i * 92, 88, wrap(it.name, 80), cost(it), true, i === 1))
box(m, 8 + 3 * 92, H - 22, 30, 17, UI.border, UI.panel)
text(m, 'All', 23 + 3 * 92, H - 10, UI.text, 'c')
tip(m, NEXT[1], 8 + 92, H - 52 - about(null, NEXT[1], 0, 0, 156) - 14)

const n = figure('<b>10</b>Bottom sheet', 'A sheet rises over the lower part of the screen: categories across its top, the whole category in three columns with no scrolling, the description on its last line. The hunt stays visible above it.', true, false)
const NR = Math.ceil(A.length / 3), NY = H - 52 - NR * 19
pane(n, 0, NY, W, H - NY)
TABS.forEach((t, i) => {
  box(n, 8 + i * 104, NY + 6, 100, 17, i ? UI.line : UI.gold, UI.panel)
  text(n, t.name, 58 + i * 104, NY + 18, i ? UI.dim : UI.gold, 'c')
})
close(n, W - 19, NY + 9)
A.forEach((it, i) => row(n, it, 8 + (i % 3) * 210, NY + 30 + (i / 3 | 0) * 19, 204))
text(n, HOT.name, 10, H - 9, UI.gold)
text(n, say(HOT), 18 + width(HOT.name), H - 9, UI.text)

const o = figure('<b>11</b>Upgrade tree', 'A window that draws each category as a tree: an upgrade that needs another one hangs off it by a line, so the order to buy in can be seen. Name and price beside each icon, description on hover.')
pane(o, 40, 40, 446, 280)
TABS.forEach((t, i) => {
  box(o, 48 + i * 83, 46, 80, 17, i ? UI.line : UI.gold, UI.panel)
  text(o, t.name, 88 + i * 83, 58, i ? UI.dim : UI.gold, 'c')
})
close(o, 468, 49)
let oy = 74
const kids = (it?: Item) => A.filter(x => it ? REQUIRES[x.name]?.[0] === it.name : !A.some(p => p.name === REQUIRES[x.name]?.[0]))
function grow(it: Item, depth: number, from?: number[]) {
  const x = 54 + depth * 142, y = oy, mine = kids(it)
  o.fillStyle = UI.dim
  if (from && from[1] === y) for (const [lx, ly, lw, lh] of [[from[0] + 8, y + 17, 1, 4], [from[0] + 8, y + 20, x - from[0] + 1, 1], [x + 8, y + 17, 1, 4]]) o.fillRect(lx, ly, lw, lh)
  else if (from) o.fillRect(from[0] + 8, from[1] + 17, 1, y - from[1] - 8), o.fillRect(from[0] + 8, y + 8, x - from[0] - 8, 1)
  cell(o, it, x, y)
  text(o, it.name, x + 21, y + 7, it === HOT ? UI.gold : cost(it) === undefined ? UI.dim : UI.text)
  if (cost(it) !== undefined) orb(o, x + 23, y + 13, can(it) ? '' : UI.dim), text(o, short(cost(it)), x + 29, y + 17, can(it) ? UI.text : UI.dim)
  if (!mine.length) oy += 24
  mine.forEach(kid => grow(kid, depth + 1, [x, y]))
}
kids().forEach(it => grow(it, 0))
