import { short } from '../core/math/num'
import { grow, price, save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR } from '../data/dragonfly/colors'
import { WILD } from '../data/game/wild'
import list from '../data/lair/list.json'
import { LAIR } from '../data/look/lair'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { blood } from '../ui/blood/blood'
import { nav } from '../ui/nav/nav'
import { smooth } from '../ui/nav/smooth'
import { badge } from '../ui/parts/badge'
import { disc } from '../ui/parts/disc'
import { gem, orb } from '../ui/parts/icons'
import { box } from '../ui/parts/panel'
import { SPOT } from '../ui/recall/button'
import { text, width } from '../ui/text/text'
import { tiny } from '../ui/text/tiny'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'

type Item = { name: string; text: string }

Object.assign(save, { quest: 10, fed: true, blood: 1250, levels: { 'Sharp Jaws': 5, 'Long Wings': 3, 'Efficient Lungs': 2, Dart: 1, Ambush: 1 } })
grow()

const main = document.querySelector('main')!, STEP = 28, TY = 304, BY = 318, bar = nav([0, 0, 0, 0].map(() => () => {})), fly = wear(COLOR)
const TABS = list.filter(c => c.side === 'Lair').map(c => ({ name: c.name, items: c.items.filter(i => i.tier === 1 && !i.off) as Item[] }))
const can = (it: Item) => (price(it.name) ?? Infinity) <= save.blood, owned = (it: Item) => price(it.name) === undefined
const PREY = WILD.slice(2, 7), EDGE = 24 + width('1250') + width('+99') + 10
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

function tabs(g: Ctx, x: number, names: string[], on: number) {
  names.forEach((n, i) => {
    const w = width(n) + 10
    box(g, x, TY, w, 15, i === on ? UI.gold : UI.line, UI.panel)
    text(g, n, x + 5, TY + 11, i === on ? UI.gold : UI.dim)
    x += w + 1
  })
  box(g, x + 3, TY, 15, 15, UI.line, UI.panel)
  g.fillStyle = UI.text
  for (const dy of [4, 7, 10]) g.fillRect(x + 7, TY + dy, 7, 1)
  box(g, x + 20, TY, 15, 15, UI.line, UI.panel)
  tri(g, x + 25, TY + 6, 0)
}

function shop(g: Ctx, x = 90) {
  const its = TABS[0].items.filter(it => !owned(it))
  tabs(g, x, TABS.map(t => t.name), 0)
  pane(g, x, BY, its.length * STEP + 8, 42)
  its.forEach((it, j) => {
    const sx = x + 4 + j * STEP
    box(g, sx + 5, BY + 4, 17, 17, can(it) ? UI.border : UI.line, UI.panel)
    g.globalAlpha = can(it) ? 1 : .4
    badge(g, it.name, sx + 7, BY + 6)
    g.globalAlpha = 1
    text(g, short(price(it.name)), sx + 14, BY + 32, can(it) ? UI.text : UI.dim, 'c')
  })
}

function cost(g: Ctx, n: number, right: number, y: number, on: boolean, rim = '') {
  const p = short(n)
  text(g, p, right, y, on ? UI.text : UI.dim, 'r', rim || undefined)
  orb(g, right - width(p) - 5, y - 4, on ? '' : UI.dim, rim)
  return width(p) + 9
}

const wide = (i: number) => width(PREY[i].name) + width(short(PREY[i].cost)) + 26

function chip(g: Ctx, x: number, y: number, w: number, i: number, tall = 15) {
  box(g, x, y, w, tall, i ? UI.line : UI.gold, UI.panel)
  text(g, PREY[i].name, x + 5, y + 11, i ? UI.dim : UI.gold)
  cost(g, PREY[i].cost, x + w - 5, y + tall - 4, !i)
}

function after(g: Ctx, x: number, y: number) {
  text(g, PREY[1].name, x, y, UI.dim, undefined, UI.panel)
  cost(g, PREY[1].cost, x + wide(1) - 12, y, false, UI.panel)
}

function skill(g: Ctx, x: number, y: number, i: number, key = false, round = false) {
  if (round) disc(g, x + 8, y + 8, 10, i ? UI.line : UI.gold)
  else box(g, x, y, 17, 17, i ? UI.line : UI.gold, UI.panel)
  if (i) text(g, '?', x + 9, y + 12, UI.faint, 'c')
  else badge(g, 'Nectar Mist', x + 2, y + 2), tiny(g, '3', x + 12, y + 10, UI.text)
  if (key) tiny(g, String(i + 1), x + 7, y + 19, i ? UI.dim : UI.text)
}

function row(g: Ctx, mist = false) {
  box(g, EDGE, 7, 17, 17, UI.line, UI.panel)
  badge(g, 'Dart', EDGE + 2, 9)
  if (!mist) return
  g.fillStyle = UI.line
  g.fillRect(EDGE + 21, 9, 1, 13)
  ;[0, 1, 2].forEach(i => skill(g, EDGE + 26 + i * 19, 7, i))
}

function idea(title: string, about: string, paint: (g: Ctx) => void) {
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
  blood(g, save.blood, false, false)
  text(g, 'Learn Auto-Target from the Lair', W - 8, 41, UI.text, 'r', UI.panel)
  text(g, '+125', W - 8, 54, UI.gold, 'r', UI.panel)
  orb(g, W - 14 - width('+125'), 50, '', UI.panel)
  bar.draw(g, false, false)
  smooth(g)
  disc(g, SPOT[0], SPOT[1], 16, UI.line)
  LAIR.forEach((line, j) => [...line].forEach((ch, i) => {
    if (ch === '.') return
    g.fillStyle = ch === 's' ? '#a8a294' : UI.text
    for (const x of i ? [SPOT[0] - i, SPOT[0] + i] : [SPOT[0]]) g.fillRect(x, SPOT[1] - 11 + j, 1, 1)
  }))
  paint(g)
}

idea('<b>1</b>By the lifeblood', 'Prey: one slim button under the lifeblood, next to the number it spends, with the prey after it in gray beside it. Abilities: in the ability row at the top, after a divider, gold when ready, with the uses left in the corner. Nothing new at the edges or the bottom.', g => {
  row(g, true)
  shop(g)
  chip(g, 13, 42, wide(0), 0)
  after(g, 19 + wide(0), 53)
})

idea('<b>2</b>Progress track', 'Prey: a track across the top with one mark per prey of the area. Gold marks are unlocked, the bright one is next with its name and price, the Marsh is the arrow at the end. A click on the bright mark buys it; pointing at any mark shows that prey. Abilities: slots in the bottom right corner with their keys.', g => {
  const x0 = 230, n = PREY.length + 2, w = wide(0) - 12
  row(g)
  shop(g)
  g.fillStyle = UI.panel
  g.fillRect(x0 - 3, 14, (n - 1) * 30 + 7, 3)
  g.fillStyle = UI.line
  g.fillRect(x0, 15, (n - 1) * 30, 1)
  g.fillStyle = UI.gold
  g.fillRect(x0, 15, 60, 1)
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 30
    if (i === n - 1) tri(g, x - 1, 13, 1, UI.dim)
    else gem(g, x, 15, i < 2 ? UI.gold : i === 2 ? UI.text : UI.dim, i === 2 ? 4 : 2)
    if (i === 2) gem(g, x, 15, UI.gold, 2)
  }
  text(g, PREY[0].name, x0 + 60 - (w >> 1), 34, UI.gold, undefined, UI.panel)
  cost(g, PREY[0].cost, x0 + 60 - (w >> 1) + w, 34, true, UI.panel)
  ;[0, 1, 2].forEach(i => skill(g, 574 + i * 21, 332, i, true))
})

idea('<b>3</b>All in the bar', 'Prey: a "Prey" tab in the shop bar; a gold dot on the tab says one can be bought. Abilities: slots at the end of the same bar. One strip at the bottom holds everything you buy or use, and hiding the bar hides it all.', g => {
  row(g)
  tabs(g, 90, ['Prey', ...TABS.map(t => t.name)], 0)
  g.fillStyle = UI.gold
  g.fillRect(90 + width('Prey') + 6, TY + 2, 2, 2)
  pane(g, 90, BY, PREY.length * 68 + 6, 42)
  PREY.forEach((_, i) => chip(g, 94 + i * 68, BY + 6, 66, i, 30))
  pane(g, 90 + PREY.length * 68 + 12, BY, 71, 42)
  ;[0, 1, 2].forEach(i => skill(g, 90 + PREY.length * 68 + 17 + i * 21, BY + 6, i, true))
})

idea('<b>4</b>High on the right edge', 'Prey: two plain lines under the objective, no boxes: the prey you can buy in gold, the one after it in gray. Abilities: a short column of slots under them. All of it stays clear of the upgrade cards, which open over the left and middle.', g => {
  row(g)
  shop(g)
  ;[0, 1].forEach(i => {
    const y = 76 + i * 13, w = cost(g, PREY[i].cost, W - 8, y, !i, UI.panel)
    text(g, PREY[i].name, W - 8 - w - 4, y, i ? UI.dim : UI.gold, 'r', UI.panel)
  })
  ;[0, 1, 2].forEach(i => skill(g, W - 25, 98 + i * 21, i))
})

idea('<b>5</b>Around the Lair button', 'Prey: a button right of the Lair button, the next prey in gray above it. Abilities: round buttons after it. Everything you click during a hunt sits in the bottom left corner, and the shop bar starts after them.', g => {
  row(g)
  chip(g, 54, 324, wide(0), 0, 17)
  after(g, 58, 319)
  ;[0, 1, 2].forEach(i => skill(g, 54 + wide(0) + 10 + i * 25, 324, i, false, true))
  shop(g, 54 + wide(0) + 92)
})

idea('<b>6</b>A line under the objective', 'Prey: one line of text under the objective, written like it: "Unlock Ladybug" and its price, gold when you can afford it; a click on the line buys. Pointing at it shows the prey and the one after. Abilities: in the ability row at the top. The quietest of the eight: no new boxes anywhere.', g => {
  row(g, true)
  shop(g)
  text(g, 'Unlock ' + PREY[0].name, W - 12 - cost(g, PREY[0].cost, W - 8, 72, true, UI.panel), 72, UI.gold, 'r', UI.panel)
})

idea('<b>7</b>Corner dock', 'One small panel in the bottom right corner. Top row: the prey to buy as a button, the next one in gray beside it. Bottom row: the ability slots with their keys.', g => {
  const x = W - 8 - 150
  row(g)
  shop(g)
  pane(g, x, H - 54, 150, 50)
  chip(g, x + 4, H - 50, wide(0), 0)
  text(g, PREY[1].name, x + wide(0) + 10, H - 39, UI.dim)
  ;[0, 1, 2].forEach(i => skill(g, x + 5 + i * 21, H - 31, i, true))
})

idea('<b>8</b>Edge tabs', 'Two tiny tabs on the right edge, one for prey, one for abilities. A gold dot means something can be bought or used. Pointing at a tab slides its list out; moving away closes it. Here the prey tab is open and the ability tab is closed.', g => {
  row(g)
  shop(g)
  pane(g, W - 112, 112, 112, 3 * 15 + 6)
  ;[0, 1, 2].forEach(i => {
    text(g, PREY[i].name, W - 106, 126 + i * 15, i ? UI.dim : UI.gold)
    cost(g, PREY[i].cost, W - 6, 126 + i * 15, !i)
  })
  pane(g, W - 20, 168, 20, 19)
  badge(g, 'Nectar Mist', W - 17, 171)
  g.fillStyle = UI.gold
  g.fillRect(W - 22, 166, 3, 3)
})
