import { short } from '../core/math/num'
import { grow, level, price, save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR } from '../data/dragonfly/colors'
import type { Kind } from '../data/enemies/enemies'
import { WILD } from '../data/game/wild'
import list from '../data/lair/list.json'
import { UPGRADES } from '../data/lair/upgrades'
import { LAIR } from '../data/look/lair'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { blood } from '../ui/blood/blood'
import { fill } from '../ui/lair/fill'
import { skill } from '../ui/lair/skill'
import { stats } from '../ui/lair/stats'
import { nav } from '../ui/nav/nav'
import { smooth } from '../ui/nav/smooth'
import { badge } from '../ui/parts/badge'
import { disc } from '../ui/parts/disc'
import { frame } from '../ui/parts/frame'
import { icon, orb } from '../ui/parts/icons'
import { box, panel } from '../ui/parts/panel'
import { SPOT } from '../ui/recall/button'
import { text, width } from '../ui/text/text'
import { wrap } from '../ui/text/wrap'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'

type Item = { name: string; text: string }

Object.assign(save, { quest: 10, fed: true, blood: 1250, levels: { 'Sharp Jaws': 5, 'Long Wings': 3, 'Efficient Lungs': 2, Dart: 1, Ambush: 1 } })
grow()

const main = document.querySelector('main')!, CARD = 190, STEP = 28, FIT = 18, bar = nav([0, 0, 0, 0].map(() => () => {})), fly = wear(COLOR), live: [Ctx, number, number][] = []
const CW = Math.max(62, ...WILD.flatMap(w => (w.kind ? [w.name] : ['Expansion:', w.name]).map(l => width(l) + 10))), BX = 90, BW = FIT * STEP + 26, TY = 304, BY = 318
const TABS = list.filter(c => c.side === 'Lair').map(c => ({ name: c.name, items: c.items.filter(i => i.tier === 1 && !i.off) as Item[] }))
const can = (it: Item) => (price(it.name) ?? Infinity) <= save.blood, owned = (it: Item) => price(it.name) === undefined
const says = (it: Item) => fill(it.name, it.text).replace(/[{}]/g, '').replace(/^manual\. /, '').split('. ').flatMap(s => wrap(s.charAt(0).toUpperCase() + s.slice(1), CARD - 14))
const HEART = TABS[0].items[2], AUTO = TABS[1].items.find(i => i.name === 'Auto Target')!
const tri = (g: Ctx, x: number, y: number, way: number, col: string = UI.text) => [0, 1, 2].forEach(i => (g.fillStyle = col, way === 1 ? g.fillRect(x + i, y + i, 1, 5 - 2 * i) : way === -1 ? g.fillRect(x + 2 - i, y + i, 1, 5 - 2 * i) : way ? g.fillRect(x + i, y + 2 - i, 5 - 2 * i, 1) : g.fillRect(x + i, y + i, 5 - 2 * i, 1)))

function pane(g: Ctx, x: number, y: number, w: number, h: number, edge: string = UI.border) {
  g.fillStyle = edge
  g.fillRect(x, y, w, h)
  g.drawImage(place().art, x + 1, y + 1, w - 2, h - 2, x + 1, y + 1, w - 2, h - 2)
  g.globalAlpha = .9
  g.fillStyle = UI.night
  g.fillRect(x + 1, y + 1, w - 2, h - 2)
  g.globalAlpha = 1
}

function slot(g: Ctx, it: Item, x: number, y: number, hot: boolean) {
  box(g, x + 5, y, 17, 17, hot ? UI.gold : owned(it) ? UI.accent : can(it) ? UI.border : UI.line, UI.panel)
  g.globalAlpha = can(it) || owned(it) ? 1 : .4
  badge(g, it.name, x + 7, y + 2)
  g.globalAlpha = 1
  if (owned(it)) icon(g, 'tick', x + 10, y + 21, UI.accent)
  else text(g, short(price(it.name)), x + 14, y + 28, hot ? UI.gold : can(it) ? UI.text : UI.dim, 'c')
}

const tall = (it: Item) => 34 + says(it).length * 11 + (it === AUTO ? 118 : 74)

function card(g: Ctx, it: Item, x: number, y: number) {
  const n = level(it.name), of = UPGRADES[it.name]?.[2].length ?? 0, p = short(price(it.name) ?? 0), low = y + 31 + says(it).length * 11
  pane(g, x, y, CARD, tall(it), UI.faint)
  text(g, it.name, x + 7, y + 14, UI.gold)
  if (n && of > 1) text(g, `${n}/${of}`, x + 12 + width(it.name), y + 14, UI.dim)
  text(g, p, x + CARD - 7, y + 14, can(it) ? UI.text : UI.dim, 'r')
  orb(g, x + CARD - 12 - width(p), y + 10, can(it) ? '' : UI.dim)
  says(it).forEach((l, i) => text(g, l, x + 7, y + 27 + i * 11, UI.text))
  g.fillStyle = UI.line
  g.fillRect(x + 7, low - 5, CARD - 14, 1)
  if (it === AUTO) live.push([g, x + 7, low])
  else stats(x + 7, low - 6).draw(g, it.name)
}

function side(g: Ctx, y: number, name: string, cost: number, can: boolean, off = false) {
  const mid = CW >> 1, p = short(cost), end = mid + (width(p) + 8 >> 1)
  panel(g, -10, y, CW + 10, 28, can ? UI.gold : UI.line, UI.night)
  text(g, name, mid, y + 12, can ? UI.gold : off ? UI.dim : UI.text, 'c')
  text(g, p, end, y + 24, can ? UI.text : UI.dim, 'r')
  orb(g, end - width(p) - 5, y + 20, can ? '' : UI.dim)
}

function mist(g: Ctx, y: number) {
  const w = width('Nectar Mist') + 10
  panel(g, -10, y, w + 10, 28, UI.gold, UI.night)
  badge(g, 'Nectar Mist', (w >> 1) - 6, y + 2)
  text(g, '3', w - 4, y + 11, UI.text, 'r')
  text(g, 'Nectar Mist', w >> 1, y + 24, UI.gold, 'c')
}

function figure(title: string, note: string, k: number, top: number) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${note}</p>`
  const c = sec.appendChild(mk(W * k, H * k)), g = ctx(c)
  g.scale(k, k)
  g.imageSmoothingEnabled = false
  g.drawImage(place().art, 0, 0)
  for (const [x, y, ang] of [[392, 150, .4], [468, 226, 2.4]]) {
    const head = ((Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings) + DF.headings) % DF.headings, [spr, sh] = fly(head, 0), half = spr.width >> 1
    g.drawImage(sh, x + 7 - half, y - half)
    g.drawImage(spr, x - half, y - 10 - half)
  }
  const edge = blood(g, save.blood, false, false) + width('+99') + 10
  box(g, edge, 7, 17, 17, UI.line, UI.panel)
  badge(g, 'Dart', edge + 2, 9)
  text(g, 'Learn Auto-Target from the Lair', W - 8, 41, UI.text, 'r', UI.panel)
  text(g, '(Costs 25 lifeblood)', W - 8, 53, UI.text, 'r', UI.panel)
  text(g, '+125', W - 8, 66, UI.gold, 'r', UI.panel)
  orb(g, W - 14 - width('+125'), 62, '', UI.panel)
  bar.draw(g, false, false)
  smooth(g)
  side(g, top, 'Ladybug', 200, true)
  side(g, top + 32, 'Butterfly', 350, false, true)
  mist(g, top + 64)
  disc(g, SPOT[0], SPOT[1], 16, UI.line)
  LAIR.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return
    g.fillStyle = ch === 's' ? '#a8a294' : UI.text
    for (const x of i ? [SPOT[0] - i, SPOT[0] + i] : [SPOT[0]]) g.fillRect(x, SPOT[1] - 11 + j, 1, 1)
  }))
  return g
}

function shop(g: Ctx, on: number, hot: Item | null, hide: boolean, from = 0, menu = false) {
  const its = TABS[on].items.filter(it => !hide || !owned(it)), seen = its.slice(from, from + FIT)
  let x = BX
  TABS.forEach((t, i) => {
    const w = width(t.name) + 10
    box(g, x, TY, w, 15, i === on ? UI.gold : UI.line, UI.panel)
    text(g, t.name, x + 5, TY + 11, i === on ? UI.gold : UI.dim)
    x += w + 1
  })
  box(g, BX + BW - 33, TY, 15, 15, menu ? UI.gold : UI.line, UI.panel)
  g.fillStyle = menu ? UI.gold : UI.text
  for (const dy of [4, 7, 10]) g.fillRect(BX + BW - 29, TY + dy, 7, 1)
  box(g, BX + BW - 16, TY, 15, 15, UI.line, UI.panel)
  tri(g, BX + BW - 11, TY + 6, 0)
  pane(g, BX, BY, BW, 42)
  if (from > 0) tri(g, BX + 4, BY + 16, -1)
  if (from + FIT < its.length) tri(g, BX + BW - 7, BY + 16, 1)
  seen.forEach((it, j) => slot(g, it, BX + 13 + j * STEP, BY + 4, it === hot))
  if (hot) card(g, hot, Math.max(CW + 6, Math.min(W - CARD - 4, BX + 27 + seen.indexOf(hot) * STEP - 80)), TY - 4 - tall(hot))
  if (!menu) return
  const mw = 142, mx = BX + BW - mw, my = TY - 37, cost = width('Cost') + 10, order = width('Order') + 10
  pane(g, mx, my, mw, 35, UI.faint)
  text(g, 'Sort', mx + 7, my + 14, UI.dim)
  frame(g, mx + 34, my + 4, order, 13, false)
  g.fillStyle = UI.line
  g.fillRect(mx + 35, my + 5, order - 2, 11)
  text(g, 'Order', mx + 34 + order / 2, my + 14, UI.text, 'c')
  frame(g, mx + 33 + order, my + 4, cost, 13, false)
  text(g, 'Cost', mx + 33 + order + cost / 2, my + 14, UI.dim, 'c')
  frame(g, mx + 7, my + 20, 11, 11, true)
  if (hide) icon(g, 'tick', mx + 9, my + 23, UI.text)
  text(g, 'Hide Completed', mx + 22, my + 29, UI.gold)
}

type Deal = [name: string, kind: Kind, cost: number, state: number] | null
type Paint = (g: Ctx, y: number, d: Deal) => void

const SETS: Deal[][] = [[['Ladybug', 'ladybug', 200, 0], ['Butterfly', 'butterfly', 350, 2], null], [['Stag Beetle', 'stagbeetle', 7000, 1], ['Rhinoceros Beetle', 'rhinocerosbeetle', 10750, 2], null]]
const edge = (d: Deal) => !d || !d[3] ? UI.gold : UI.line, ink = (d: Deal) => !d || !d[3] ? UI.gold : d[3] > 1 ? UI.dim : UI.text, pay = (d: Deal) => d && !d[3] ? UI.text : UI.dim

function cost(g: Ctx, d: Deal, right: number, y: number) {
  const p = d ? short(d[2]) : 'x3'
  text(g, p, right, y, d ? pay(d) : UI.text, 'r')
  if (d) orb(g, right - width(p) - 5, y - 4, d[3] ? UI.dim : '')
}

function plate(g: Ctx, y: number, w: number, h: number, d: Deal) {
  g.fillStyle = edge(d)
  g.fillRect(0, y, w - 1, h)
  g.fillRect(0, y + 1, w, h - 2)
  g.fillStyle = UI.night
  g.fillRect(0, y + 1, w - 1, h - 2)
  g.fillStyle = UI.line
  g.fillRect(0, y + 1, w - 1, 1)
  g.fillStyle = '#050908'
  g.fillRect(0, y + h - 2, w - 1, 1)
}

function cards(title: string, about: string, pitch: number, paint: Paint) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p><div class="pair"></div>`
  for (const set of SETS) {
    const c = sec.lastElementChild!.appendChild(mk(600, 312)), g = ctx(c)
    g.scale(3, 3)
    g.imageSmoothingEnabled = false
    g.translate(0, -120)
    g.drawImage(place().art, 0, 0)
    set.forEach((d, i) => paint(g, 132 + i * pitch, d))
  }
}

main.insertAdjacentHTML('beforeend', '<h3>Card designs: 4 options</h3><p>Left edge of the screen at 3x. In every option the three cards are the same size. Left picture: a prey you can buy, the prey after it (grayed, no padlock), Nectar Mist with 3 uses. Right picture: the longest names in the game and a prey you cannot afford yet.</p>')

cards('<b>1</b>Compact plates', 'The smallest plate that still fits every name: a long name breaks onto the second line and the price sits at the bottom right. 88 by 24, against 85 by 28 today, and all three are the same.', 26, (g, y, d) => {
  const rows = wrap(d ? d[0] : 'Nectar Mist', 78)
  plate(g, y, 88, 24, d)
  rows.forEach((r, i) => text(g, r, 5, y + 10 + i * 10, ink(d)))
  cost(g, d, 83, y + 20)
})

cards('<b>2</b>Slim tabs', 'One thin line per card: name at the left, price at the right, a lit top edge and a colored end. 134 by 15: the three together are barely taller than one card is today.', 17, (g, y, d) => {
  plate(g, y, 134, 15, d)
  g.fillStyle = edge(d)
  g.fillRect(0, y + 1, 2, 13)
  text(g, d ? d[0] : 'Nectar Mist', 7, y + 11, ink(d))
  cost(g, d, 128, y + 11)
})

cards('<b>3</b>Split buttons', 'The name in one cell and the price in its own darker cell, like a buy button in a strategy game.', 17, (g, y, d) => {
  plate(g, y, 136, 15, d)
  g.fillStyle = UI.panel
  g.fillRect(95, y + 1, 40, 13)
  g.fillStyle = edge(d)
  g.fillRect(94, y + 1, 1, 13)
  text(g, d ? d[0] : 'Nectar Mist', 6, y + 11, ink(d))
  cost(g, d, 131, y + 11)
})

cards('<b>4</b>Plates with a progress line', 'Name over price on a small plate, 92 by 24. A thin line along its bottom fills up as your lifeblood nears the price, so you can see a purchase coming.', 26, (g, y, d) => {
  plate(g, y, 92, 24, d)
  text(g, d ? d[0] : 'Nectar Mist', 6, y + 10, ink(d))
  if (!d) return void text(g, '3 uses left', 6, y + 20, UI.text)
  orb(g, 8, y + 16, d[3] ? UI.dim : '')
  text(g, short(d[2]), 14, y + 20, pay(d))
  if (d[3] > 1) return
  g.fillStyle = d[3] ? UI.dim : UI.gold
  g.fillRect(0, y + 22, Math.round(90 * Math.min(1, save.blood / d[2])), 1)
})

main.insertAdjacentHTML('beforeend', '<h3>Where the cards go: 3 places</h3><p>Still open from the last round. Drawn with the old card look; the place is what to pick here.</p>')

shop(figure('<b>1</b>Middle of the left edge', 'The three cards hang off the left edge at mid height: the prey card you can buy, the next one, then Nectar Mist.', 2, 134), 0, HEART, true)
shop(figure('<b>2</b>Low on the left edge', 'The same three cards just above the Lair button, so everything you click on the left is in one corner.', 2, 214), 1, AUTO, true)
shop(figure('<b>3</b>High on the left edge', 'The same three cards under the lifeblood, next to the number they spend.', 2, 44), 0, null, true)

function play() {
  for (const [to, x, y] of live) {
    to.fillStyle = '#0b1413'
    to.fillRect(x, y, 176, 112)
    to.save()
    to.translate(x - 394, y - 44)
    skill(to, 'Auto Target')
    to.restore()
  }
  requestAnimationFrame(play)
}
play()
