import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { RARE } from '../data/game/rare'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { box } from '../ui/parts/panel'
import { text } from '../ui/text/text'
import { marsh } from '../world/place/marsh'

const main = document.querySelector('main')!, art = marsh(47).art, IX = W - 88, CATS = ['Rare prey', 'Other prey', 'The run', 'Controls']
const P = (g: Ctx, x: number, y: number, w: number, h: number, edge: string = UI.line) => box(g, x, y, w, h, edge, UI.panel)
const HEAD = ['Kind', 'Chance', 'Health', 'Damage', 'LB', 'Kill bonus']
const ROWS = RARE.kinds.map(k => [k.name, '1 in ' + k.odds, 'x' + k.hp, 'x' + k.power, 'x' + k.pay, 'x' + k.gift])
const NOTES = ['Kill bonus multiplies damage and health', 'until the run ends', 'Only your two newest prey can be rare', 'Auto Target never picks them', 'Killed this run: 2', 'Killed in all: 17']
const OTHER = [['Golden prey', UI.gold, 'Pays x2 LB'], ['Ghost prey', '#c4d4ff', 'Comes every 25 s, stays 10 s, pays x10 LB'], ['Prey in Nectar Mist', '#e58fb0', 'Pays x2 LB']]
const RUN = ['A run ends when you return to the Lair', 'or when every Dragonfly has fallen', 'Falling costs 50% of your lifeblood', 'Molts and kill bonuses last one run']
const KEYS = [['A', 'Mark the prey you point at'], ['S', 'Dart'], ['P', 'Pause'], ['M', 'Music on or off'], ['Click', 'Details of a prey or Dragonfly']]

function figure(title: string, about: string) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  const c = sec.appendChild(mk(W, H))
  Object.assign(c.style, { width: W * 2 + 'px', height: H * 2 + 'px' })
  const g = ctx(c)
  g.drawImage(art, 0, 0)
  ;['i', '', '', ''].forEach((s, i) => (P(g, IX + i * 21, 8, 17, 17, i ? UI.line : UI.gold), text(g, s, IX + i * 21 + 9, 21, UI.gold, 'c')))
  text(g, 'Kill 1 Giant Cicada', W - 7, 38, UI.text, 'r', UI.panel)
  text(g, '???', W - 7, 51, UI.gold, 'r', UI.panel)
  return g
}

function table(g: Ctx, x: number, y: number, cols: number[], pick = HEAD.map((_, i) => i)) {
  let cx = x
  pick.forEach((c, j) => {
    text(g, HEAD[c], cx, y, UI.dim)
    ROWS.forEach((r, i) => text(g, r[c], cx, y + 14 + i * 13, c ? (c > 4 ? UI.accent : UI.text) : RARE.kinds[i].ink))
    cx += cols[j]
  })
}

const lines = (g: Ctx, list: string[], x: number, y: number, col: string = UI.text) => list.forEach((l, i) => text(g, l, x, y + i * 12, col))

const a = figure('<b>1</b>Dropdown with tabs', 'A box drops from the icon. Categories are tabs across its top; everything about one category shows at once.')
P(a, 316, 28, 318, 182, UI.gold)
CATS.forEach((n, i) => (P(a, 322 + i * 77, 34, 74, 16, i ? UI.line : UI.gold), text(a, n, 359 + i * 77, 46, i ? UI.dim : UI.gold, 'c')))
table(a, 326, 68, [50, 56, 46, 50, 34, 60])
lines(a, NOTES.slice(0, 4), 326, 128, UI.dim)
text(a, NOTES[4], 326, 190, UI.text)
text(a, NOTES[5], 470, 190, UI.text)

const b = figure('<b>2</b>Side drawer', 'A tall panel down the right edge. Categories fold open and shut, so several can be open; it covers the cards at the bottom right.')
P(b, 420, 28, 214, 326, UI.gold)
text(b, 'v  Rare prey', 428, 44, UI.gold)
ROWS.forEach((r, i) => {
  const y = 62 + i * 40
  text(b, r[0], 432, y, RARE.kinds[i].ink)
  text(b, r[1], 626, y, UI.text, 'r')
  text(b, `Health ${r[2]}  Damage ${r[3]}  LB ${r[4]}`, 432, y + 12, UI.dim)
  text(b, 'Kill bonus ' + r[5], 432, y + 24, UI.accent)
})
lines(b, NOTES.slice(2, 6), 432, 186, UI.dim)
CATS.slice(1).forEach((n, i) => (b.fillStyle = UI.line, b.fillRect(426, 240 + i * 22, 202, 1), text(b, '>  ' + n, 428, 256 + i * 22, UI.text)))

const c = figure('<b>3</b>Small card with pages', 'The smallest box: one short page at a time, arrows to turn pages. Hides the least of the hunt, shows the least at once.')
P(c, 400, 28, 234, 118, UI.gold)
text(c, 'Rare prey', 408, 43, UI.gold)
text(c, '<  1 / 6  >', 626, 43, UI.dim, 'r')
table(c, 408, 60, [70, 76, 60], [0, 1, 5])
lines(c, NOTES.slice(0, 2), 408, 116, UI.dim)

const d = figure('<b>4</b>List and page', 'Categories listed down the left of the box, the page on the right. The usual help-menu shape; room for many more categories later.')
P(d, 234, 28, 400, 176, UI.gold)
CATS.concat(['Molts', 'Lifeblood']).forEach((n, i) => (i || (d.fillStyle = UI.gold, d.fillRect(240, 37, 2, 12)), text(d, n, 247, 47 + i * 18, i ? UI.dim : UI.gold)))
d.fillStyle = UI.line
d.fillRect(318, 34, 1, 164)
table(d, 328, 47, [50, 56, 46, 50, 34, 60])
lines(d, NOTES.slice(0, 4), 328, 108, UI.dim)
text(d, NOTES[4], 328, 174, UI.text)
text(d, NOTES[5], 470, 174, UI.text)

main.insertAdjacentHTML('beforeend', '<h3>The other categories</h3><p>The same box as design 1, one picture per category, so you can judge what goes in each.</p>')
;[OTHER, RUN, KEYS].forEach((list, k) => {
  const g = figure(CATS[k + 1], '')
  P(g, 316, 28, 318, 30 + list.length * (k ? 14 : 28) + 14, UI.gold)
  CATS.forEach((n, i) => (P(g, 322 + i * 77, 34, 74, 16, i === k + 1 ? UI.gold : UI.line), text(g, n, 359 + i * 77, 46, i === k + 1 ? UI.gold : UI.dim, 'c')))
  if (k === 0) OTHER.forEach(([n, col, what], i) => (text(g, n, 326, 70 + i * 28, col), text(g, what, 326, 82 + i * 28, UI.dim)))
  if (k === 1) lines(g, RUN, 326, 70)
  if (k === 2) KEYS.forEach(([key, what], i) => (text(g, key, 326, 70 + i * 14, UI.gold), text(g, what, 366, 70 + i * 14, UI.text)))
})
