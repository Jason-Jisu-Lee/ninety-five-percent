import { short } from '../core/math/num'
import { grow, level, price, save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR } from '../data/dragonfly/colors'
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
import { icon, orb } from '../ui/parts/icons'
import { box } from '../ui/parts/panel'
import { SPOT } from '../ui/recall/button'
import { text, width } from '../ui/text/text'
import { wrap } from '../ui/text/wrap'
import { card as prey } from '../ui/wild/card'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'

type Item = { name: string; text: string }
type Open = (g: Ctx, tab: number, hot: Item) => void

Object.assign(save, { quest: 10, fed: true, blood: 1250, levels: { 'Sharp Jaws': 5, 'Long Wings': 3, 'Efficient Lungs': 2, Dart: 1, Ambush: 1 } })
grow()

const main = document.querySelector('main')!, CW = 66, CX = W - 8 - CW * 2 - 4, CARD = 190, STEP = 28, X0 = 92, bar = nav([0, 0, 0, 0].map(() => () => {})), fly = wear(COLOR), live: [Ctx, number, number][] = []
const TABS = list.filter(c => c.side === 'Lair').map(c => ({ name: c.name, items: c.items.filter(i => i.tier === 1 && !i.off) as Item[] }))
const can = (it: Item) => (price(it.name) ?? Infinity) <= save.blood, owned = (it: Item) => price(it.name) === undefined
const says = (it: Item) => fill(it.name, it.text).replace(/[{}]/g, '').replace(/^manual\. /, '').split('. ').flatMap(s => wrap(s.charAt(0).toUpperCase() + s.slice(1), CARD - 14))
const PICKS = [TABS[0].items[2], TABS[1].items.find(i => i.name === 'Auto Target')!], NOTES = ['Pointing at Strong Heart: the card holds the stat table, with the stat it changes in gold.', 'Pointing at Auto Target: the card plays its animation.']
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

function cell(g: Ctx, it: Item, x: number, y: number, hot: boolean) {
  box(g, x, y, 17, 17, hot ? UI.gold : owned(it) ? UI.accent : can(it) ? UI.border : UI.line, UI.panel)
  g.globalAlpha = can(it) || owned(it) ? 1 : .4
  badge(g, it.name, x + 2, y + 2)
  g.globalAlpha = 1
}

function under(g: Ctx, it: Item, x: number, y: number, hot: boolean) {
  cell(g, it, x + 5, y, hot)
  if (owned(it)) icon(g, 'tick', x + 10, y + 21, UI.accent)
  else text(g, short(price(it.name)), x + 14, y + 28, hot ? UI.gold : can(it) ? UI.text : UI.dim, 'c')
}

function beside(g: Ctx, it: Item, x: number, y: number, hot: boolean) {
  cell(g, it, x, y, hot)
  if (owned(it)) return icon(g, 'tick', x + 22, y + 6, UI.accent)
  orb(g, x + 24, y + 8, can(it) ? '' : UI.dim)
  text(g, short(price(it.name)), x + 29, y + 12, hot ? UI.gold : can(it) ? UI.text : UI.dim)
}

const moving = (it: Item) => it === PICKS[1], tall = (it: Item) => 34 + says(it).length * 11 + (moving(it) ? 118 : 74)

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
  if (moving(it)) live.push([g, x + 7, low])
  else stats(x + 7, low - 6).draw(g, it.name)
}

function figure(sec: Element, note: string, k: number) {
  sec.insertAdjacentHTML('beforeend', `<p class="note">${note}</p>`)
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
  prey(g, CX, CW, ['Ladybug'], 200, true, false)
  prey(g, CX + CW + 4, CW, [], 350, false, false)
  disc(g, SPOT[0], SPOT[1], 16, UI.line)
  LAIR.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return
    g.fillStyle = ch === 's' ? '#a8a294' : UI.text
    for (const x of i ? [SPOT[0] - i, SPOT[0] + i] : [SPOT[0]]) g.fillRect(x, SPOT[1] - 11 + j, 1, 1)
  }))
  return g
}

function design(title: string, about: string, hide: string, open: Open, shut: (g: Ctx) => void) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  PICKS.forEach((hot, tab) => open(figure(sec, NOTES[tab], 2), tab, hot))
  shut(figure(sec, 'Hidden: ' + hide, 1))
}

const fit = (x: number) => Math.max(4, Math.min(W - CARD - 4, x))

function tabs(g: Ctx, x: number, y: number, on: number, pad: number, gap: number) {
  TABS.forEach((t, i) => {
    const w = width(t.name) + pad * 2
    box(g, x, y, w, 15, i === on ? UI.gold : UI.line, UI.panel)
    text(g, t.name, x + pad, y + 11, i === on ? UI.gold : UI.dim)
    x += w + gap
  })
  return x
}

design('<b>1</b>Bottom bar', 'A bar of icons along the bottom, each with its price under it, the categories as tabs on top. The card opens above the icon you point at. Bright border = can buy, dim = too expensive, green tick = owned.', 'only a small arrow stays at the bottom edge; a click on it brings the bar back.', (g, on, hot) => {
  const its = TABS[on].items, w = its.length * STEP + 8, i = its.indexOf(hot), end = tabs(g, X0, 304, on, 5, 1)
  box(g, end + 2, 304, 15, 15, UI.line, UI.panel)
  tri(g, end + 7, 310, 0)
  pane(g, X0, 318, w, 42)
  its.forEach((it, j) => under(g, it, X0 + 4 + j * STEP, 322, it === hot))
  card(g, hot, fit(X0 + j0(i) - 80), 300 - tall(hot))
}, g => {
  pane(g, X0, 350, 40, 10)
  tri(g, X0 + 18, 353, 2)
})

function j0(i: number) {
  return 4 + i * STEP + 14
}

design('<b>2</b>Side rail', 'A slim column down the left edge: one category at a time, picked from the box at its top, each icon with its price beside it. The card opens to the right of the icon. Takes the least width.', 'the rail slides off the edge and leaves a small tab; a click on the tab brings it back.', (g, on, hot) => {
  const its = TABS[on].items, h = 22 + its.length * 18 + 2, i = its.indexOf(hot)
  pane(g, 0, 38, 68, h)
  box(g, 3, 41, 62, 15, UI.line, UI.panel)
  text(g, TABS[on].name, 7, 52, UI.gold)
  tri(g, 57, 47, 0)
  its.forEach((it, j) => beside(g, it, 5, 59 + j * 18, it === hot))
  pane(g, 67, 38 + (h >> 1) - 14, 10, 28)
  tri(g, 70, 38 + (h >> 1) - 3, -1)
  card(g, hot, 82, Math.max(30, Math.min(H - 4 - tall(hot), 59 + i * 18 - 20)))
}, g => {
  pane(g, 0, 150, 10, 28)
  tri(g, 4, 161, 1)
})

design('<b>3</b>Top tray', 'A tray under the lifeblood, next to the number it spends: category tabs, then one row of icons with prices. The card drops below the icon. Keeps the bottom of the screen free.', 'the tray folds up into one small "Lair" button under the lifeblood.', (g, on, hot) => {
  const its = TABS[on].items, i = its.indexOf(hot), w = Math.max(its.length * STEP, 276) + 10
  pane(g, 4, 42, w, 58)
  const end = tabs(g, 8, 45, on, 5, 2)
  box(g, end, 45, 15, 15, UI.line, UI.panel)
  tri(g, end + 5, 50, 2)
  its.forEach((it, j) => under(g, it, 8 + j * STEP, 64, it === hot))
  card(g, hot, fit(8 + j0(i) - 84), 104)
}, g => {
  box(g, 8, 44, 38, 15, UI.line, UI.panel)
  text(g, 'Lair', 13, 55, UI.text)
  tri(g, 36, 50, 0)
})

design('<b>4</b>Category buttons', 'Five small category buttons beside the Lair button. Pointing at one opens its row of icons with prices above it; moving the pointer away closes the row by itself. Nothing else is on screen until you reach for it.', 'this is how it looks whenever the pointer is elsewhere: only the five buttons.', (g, on, hot) => {
  const its = TABS[on].items, i = its.indexOf(hot)
  tabs(g, X0, 341, on, 6, 3)
  pane(g, X0, 296, its.length * STEP + 8, 42)
  its.forEach((it, j) => under(g, it, X0 + 4 + j * STEP, 300, it === hot))
  card(g, hot, fit(X0 + j0(i) - 80), 292 - tall(hot))
}, g => void tabs(g, X0, 341, -1, 6, 3))

function play() {
  for (const [g, x, y] of live) {
    g.fillStyle = '#0b1413'
    g.fillRect(x, y, 176, 112)
    g.save()
    g.translate(x - 394, y - 44)
    skill(g, 'Auto Target')
    g.restore()
  }
  requestAnimationFrame(play)
}
play()
