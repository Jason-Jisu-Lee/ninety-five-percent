import { ctx, mk, type Ctx } from '../core/screen/canvas'
import list from '../data/lair/list.json'
import { BADGES, INK } from '../data/look/badges'
import { ORB, UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { lairScreen } from '../ui/lair/lair'
import { box } from '../ui/parts/panel'
import { text } from '../ui/text/text'
import { marsh } from '../world/place/marsh'

const main = document.querySelector('main')!, art = marsh(47).art, TABS = list.filter(c => c.side === 'Lair'), ITEMS = TABS[0].items, OWNED = [3, 0, 2, 0, 1, 0, 0, 0, 0, 0, 0, 0]
const P = (g: Ctx, x: number, y: number, w: number, h: number, edge: string = UI.line) => box(g, x, y, w, h, edge, UI.panel)
const clean = (s: string) => s.replace(/[[\]]/g, ''), short = (n: number) => n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? +(n / 1e3).toFixed(1) + 'k' : n.toLocaleString('en-US')

function figure(title: string, about: string) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  const c = sec.appendChild(mk(W, H))
  Object.assign(c.style, { width: W * 2 + 'px', height: H * 2 + 'px' })
  return ctx(c)
}

function badge(g: Ctx, name: string, x: number, y: number) {
  BADGES[name]?.forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && INK[ch] && (g.fillStyle = INK[ch], g.fillRect(x + i, y + j, 1, 1))))
}

function orb(g: Ctx, x: number, y: number) {
  g.fillStyle = ORB['#']
  g.fillRect(x + 1, y, 3, 5)
  g.fillRect(x, y + 1, 5, 3)
}

function rows(g: Ctx, x: number, y: number, w: number, n: number, rh: number, hot: number) {
  ITEMS.slice(0, n).forEach((it, i) => {
    const ry = y + i * (rh + 4), lv = OWNED[i], cost = it.cost[lv], can = cost <= 600
    P(g, x, ry, w, rh, i === hot ? UI.gold : UI.line)
    badge(g, it.name, x + 8, ry + (rh - 13 >> 1))
    text(g, it.name, x + 30, ry + 14, i === hot ? UI.gold : UI.text)
    text(g, clean(it.text), x + 30, ry + 26, UI.dim)
    text(g, `Lv ${lv}`, x + w - 78, ry + rh / 2 + 4, UI.dim, 'r')
    P(g, x + w - 70, ry + (rh - 15 >> 1), 62, 15, can ? UI.gold : UI.line)
    orb(g, x + w - 64, ry + (rh - 15 >> 1) + 5)
    text(g, short(cost), x + w - 12, ry + (rh - 15 >> 1) + 11, can ? UI.gold : UI.dim, 'r')
  })
}

function tabs(g: Ctx, x: number, y: number, w: number) {
  TABS.forEach((t, i) => (P(g, x, y + i * 26, w, 22, i ? UI.line : UI.gold), text(g, t.name, x + w / 2, y + 15 + i * 26, i ? UI.dim : UI.gold, 'c')))
}

function purse(g: Ctx, x: number, y: number) {
  orb(g, x, y - 6)
  text(g, '612', x + 9, y, UI.text, undefined, UI.panel)
}

const live = lairScreen(false), now = figure('<b>1</b>Now', 'The Lair as it is in the game today, drawn by the game itself with your own save.')
live.open(0)

const full = figure('<b>2</b>Layout 1, full screen', 'The Evolution layout 1 with the real Lair data: categories on the left, one upgrade per row with its icon, effect, level and price. No stat table and no animation panel.')
full.fillStyle = '#0c1211'
full.fillRect(0, 0, W, H)
text(full, 'Lair', 12, 18, UI.gold, undefined, undefined, 2)
purse(full, W - 44, 18)
tabs(full, 12, 40, 110)
rows(full, 134, 40, 494, 7, 34, 2)
text(full, `1 to 7 of ${ITEMS.length}`, 134 + 247, 314, UI.dim, 'c')
P(full, W - 86, H - 26, 74, 18, UI.border)
text(full, 'Leave', W - 49, H - 13, UI.text, 'c')

const side = figure('<b>3</b>Layout 1 inside the run', 'The same rows as a panel over the hunt, for buying without leaving. The hunt keeps going on the left; the panel opens and closes with the Lair button.')
side.drawImage(art, 0, 0)
side.globalAlpha = .9
side.fillStyle = '#0c1211'
side.fillRect(300, 0, 340, H)
side.globalAlpha = 1
purse(side, 14, 18)
TABS.forEach((t, i) => (P(side, 306 + i * 66, 8, 62, 18, i ? UI.line : UI.gold), text(side, t.name, 337 + i * 66, 21, i ? UI.dim : UI.gold, 'c')))
rows(side, 306, 32, 328, 8, 34, 2)
text(side, `1 to 8 of ${ITEMS.length}`, 470, 346, UI.dim, 'c')

function frame() {
  now.drawImage(art, 0, 0)
  live.draw(now)
  requestAnimationFrame(frame)
}
frame()
