import { short } from '../core/math/num'
import { afford, grow, level, price, save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import list from '../data/lair/list.json'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { seen, short as lacks } from '../ui/lair/rules'
import { badge } from '../ui/parts/badge'
import { gauge } from '../ui/parts/bar'
import { icon, orb } from '../ui/parts/icons'
import { box, panel } from '../ui/parts/panel'
import { upgradeCard } from '../ui/shop/card'
import { text, width } from '../ui/text/text'

Object.assign(save, { blood: 1864, quest: 12, got: 4, fed: true, levels: { 'Sharp Jaws': 6, 'Strong Heart': 3, 'Long Wings': 2, 'Efficient Lungs': 2, Dart: 1, 'Auto Target': 1, 'Wing Clip': 1, Dragonfly: 2 }, caught: { fruitfly: 40, moth: 9, mayfly: 6, ladybug: 3 } })
grow()

const main = document.querySelector('main')!, TABS = ['Prey', 'Anatomy', 'Instinct', 'Swarm', 'Appetite', 'Wildlife'], ON = 'Anatomy', HOT = 2, GOAL = 'Kill 3 Butterflies', BLOOD = String(save.blood), LW = 24 + width(BLOOD) * 2 + 9
const ITEMS = list.find(c => c.name === ON)!.items.filter(it => !it.off && seen(0, ON, it)).map(it => {
  const shut = lacks(it.name).length > 0, c = shut ? undefined : price(it.name)
  return { it, shut, c, ok: !shut && afford(c), lv: level(it.name), p: short(c ?? 0) }
})
const load = (src: string) => new Promise<HTMLImageElement>(ok => {
  const i = new Image()
  i.onload = () => ok(i)
  i.src = src
})
const big = (g: Ctx, s: string, x: number, y: number, col: string, align?: 'c' | 'r') => text(g, s, x, y, col, align, undefined, 2)
const twice = (g: Ctx, x: number, y: number, draw: () => void) => (g.save(), g.translate(x, y), g.scale(2, 2), draw(), g.restore())
const ink = (r: typeof ITEMS[number], hot: boolean) => hot ? UI.gold : r.ok ? UI.text : UI.dim
const edge = (r: typeof ITEMS[number], hot: boolean) => hot ? UI.gold : r.ok ? UI.border : UI.line
let n = 0

Promise.all(['./hud/now.png', './hud/pond.png'].map(load)).then(([now, pond]) => {
  const world = (g: Ctx, x: number, y: number, w: number, h: number) => g.drawImage(pond, x, y, w, h, x, y, w, h)
  const keep = (g: Ctx, x: number, y: number, w: number, h: number, dx = x, dy = y) => g.drawImage(now, x * 2, y * 2, w * 2, h * 2, dx, dy, w, h)
  function shot(title: string, note: string, draw: (g: Ctx) => void) {
    const sec = main.appendChild(document.createElement('section'))
    sec.innerHTML = `<h2><b>${n++}</b>${title}</h2><p>${note}</p>`
    const g = ctx(sec.appendChild(mk(W * 2, H * 2)))
    g.imageSmoothingEnabled = false
    g.scale(2, 2)
    draw(g)
  }
  function blood(g: Ctx) {
    panel(g, 6, 4, LW, 24, UI.faint, UI.panel)
    twice(g, 18, 16, () => orb(g, 0, 0))
    big(g, BLOOD, 30, 23, UI.text)
    keep(g, 66, 5, 40, 19, LW + 11, 6)
  }
  function goal(g: Ctx, x: number, y: number, w: number, boxed = true) {
    if (boxed) panel(g, x, y, w, 45, UI.faint, UI.panel)
    text(g, GOAL, x + 8, y + 14, UI.text)
    gauge(g, x + 8, y + 20, w - 50, 0, UI.gold)
    text(g, '0 / 3', x + w - 8, y + 25, UI.dim, 'r')
    orb(g, x + 11, y + 34)
    text(g, '+350', x + 18, y + 38, UI.gold)
  }
  function base(g: Ctx) {
    g.drawImage(pond, 0, 0)
    keep(g, 548, 11, 92, 15)
    keep(g, 12, 313, 38, 38)
    blood(g)
  }
  function tabs(g: Ctx, x: number, y: number) {
    for (const t of TABS) {
      const w = width(t) + 10, lit = t === ON
      box(g, x, y, w, 15, lit ? UI.gold : UI.line, UI.panel)
      text(g, t, x + 5, y + 11, lit ? UI.gold : UI.dim)
      x += w + 1
    }
    box(g, x + 3, y, 15, 15, UI.line, UI.panel)
    box(g, x + 20, y, 15, 15, UI.line, UI.panel)
    g.fillStyle = UI.text
    for (const dy of [4, 7, 10]) g.fillRect(x + 7, y + dy, 7, 1)
    for (let i = 0; i < 3; i++) g.fillRect(x + 25 + i, y + 6 + i, 5 - 2 * i, 1)
  }
  const card = (g: Ctx, mid: number, low: number) => upgradeCard(g, ITEMS[HOT].it, true, mid, low, ITEMS[HOT].c, ITEMS[HOT].ok, '')

  shot('Now', 'The game as it is today, pointer on Strong Heart.', g => g.drawImage(now, 0, 0, W, H))

  shot('Same places, boxed and bigger', 'Lifeblood at twice the size in a box. The objective in a box. The shop is untouched.', g => {
    g.drawImage(now, 0, 0, W, H)
    for (const [x, y, w, h] of [[0, 0, 110, 30], [455, 0, 185, 11], [530, 27, 110, 46], [4, 64, 38, 22]]) world(g, x, y, w, h)
    blood(g)
    goal(g, 498, 29, 136)
  })

  shot('Names in the bar', 'The bar stays where it is. Every upgrade shows its name and its price. 5 fit across; the rest scroll.', g => {
    let x = 96, mid = 0
    base(g)
    goal(g, 498, 29, 136)
    tabs(g, 90, 304)
    panel(g, 90, 318, 542, 48, UI.border, UI.night)
    ITEMS.some((r, i) => {
      const w = 24 + Math.max(width(r.it.name) + (r.lv ? width(String(r.lv)) + 5 : 0), r.shut ? 8 : 10 + width(r.p)) + 7, hot = i === HOT
      if (x + w > 620) return true
      box(g, x, 323, w, 32, edge(r, hot), UI.panel)
      g.globalAlpha = r.ok ? 1 : .4
      badge(g, r.it.name, x + 6, 327)
      g.globalAlpha = 1
      text(g, r.it.name, x + 24, 336, ink(r, hot))
      if (r.lv) text(g, String(r.lv), x + 29 + width(r.it.name), 336, UI.dim)
      if (r.shut) icon(g, 'lock', x + 24, 341, UI.faint)
      else orb(g, x + 27, 345, r.ok ? '' : UI.dim), text(g, r.p, x + 34, 349, ink(r, hot))
      if (hot) mid = x + w / 2
      x += w + 3
      return false
    })
    g.fillStyle = UI.text
    for (let i = 0; i < 3; i++) g.fillRect(623 + i, 334 + i, 1, 5 - 2 * i)
    card(g, mid, 300)
  })

  shot('List on the right, always there', 'One row per upgrade: name, level, price. The objective sits on top of it. It covers the right quarter of the pond.', g => {
    base(g)
    panel(g, 468, 28, 168, 328, UI.border, UI.night)
    goal(g, 470, 28, 164, false)
    g.fillStyle = UI.line
    g.fillRect(476, 74, 152, 1)
    TABS.forEach((t, i) => {
      const x = 476 + i % 3 * 51, y = 79 + (i / 3 | 0) * 16, lit = t === ON
      box(g, x, y, 50, 15, lit ? UI.gold : UI.line, UI.panel)
      text(g, t, x + 25, y + 11, lit ? UI.gold : UI.dim, 'c')
    })
    ITEMS.slice(0, 9).forEach((r, i) => {
      const y = 114 + i * 24, hot = i === HOT
      box(g, 476, y, 146, 23, edge(r, hot), UI.panel)
      g.globalAlpha = r.ok ? 1 : .4
      badge(g, r.it.name, 481, y + 5)
      g.globalAlpha = 1
      text(g, r.it.name, 499, y + 10, ink(r, hot))
      if (r.lv) text(g, String(r.lv), 617, y + 10, UI.dim, 'r')
      if (r.shut) icon(g, 'lock', 499, y + 12, UI.faint)
      else orb(g, 502, y + 16, r.ok ? '' : UI.dim), text(g, r.p, 509, y + 20, ink(r, hot))
    })
    g.fillStyle = UI.line
    g.fillRect(625, 114, 3, 215)
    g.fillStyle = UI.faint
    g.fillRect(625, 114, 3, 176)
    box(g, 476, 335, 15, 15, UI.line, UI.panel)
    g.fillStyle = UI.text
    for (const dy of [4, 7, 10]) g.fillRect(480, 335 + dy, 7, 1)
    card(g, 368, 262)
  })

  shot('Big list that opens', 'Letters at their size. It opens from the category buttons at the bottom and covers the hunt while it is open; the hunt keeps going underneath.', g => {
    base(g)
    goal(g, 498, 29, 136)
    tabs(g, 90, 341)
    panel(g, 92, 78, 352, 246, UI.border, UI.night)
    big(g, ON, 102, 100, UI.text)
    g.fillStyle = UI.faint
    g.fillRect(102, 105, 332, 1)
    ITEMS.slice(0, 7).forEach((r, i) => {
      const y = 112 + i * 29, hot = i === HOT
      if (hot) g.fillStyle = UI.line, g.fillRect(98, y - 2, 340, 30)
      g.globalAlpha = r.ok ? 1 : .4
      twice(g, 102, y, () => badge(g, r.it.name, 0, 0))
      g.globalAlpha = 1
      big(g, r.it.name, 136, y + 20, ink(r, hot))
      if (r.lv) big(g, String(r.lv), 146 + width(r.it.name) * 2, y + 20, UI.dim)
      if (r.shut) twice(g, 418, y + 5, () => icon(g, 'lock', 0, 0, UI.faint))
      else big(g, r.p, 434, y + 20, ink(r, hot), 'r'), twice(g, 420 - width(r.p) * 2, y + 13, () => orb(g, 0, 0, r.ok ? '' : UI.dim))
    })
    panel(g, 448, 78, 184, 246, UI.border, UI.night)
    big(g, ITEMS[HOT].it.name, 458, 100, UI.gold)
    ;['+75% (+25%)', 'of base', 'health'].forEach((s, i) => big(g, s, 458, 126 + i * 18, UI.text))
  })
})
