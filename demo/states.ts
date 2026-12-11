import { short } from '../core/math/num'
import { blend, ctx, mk, type Ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { W } from '../data/look/screen'
import { badge } from '../ui/parts/badge'
import { dot } from '../ui/parts/dot'
import { frame } from '../ui/parts/frame'
import { icon, orb } from '../ui/parts/icons'
import { box, panel } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'

type It = { name: string; n: number; of: number; c: number; ok: boolean; shut?: boolean; say: string }
type Draw = (g: Ctx, it: It, x: number, y: number) => void
type Look = { title: string; says: string; under?: Draw; over?: Draw; back?: Draw; row?: Draw; count?: string }

const ITEMS: It[] = [
  { name: 'Wing Clip', n: 0, of: 3, c: 150, ok: true, say: 'never learned, affordable' },
  { name: 'Perch Hunter', n: 0, of: 3, c: 300, ok: false, say: 'never learned, too expensive' },
  { name: 'Sharp Jaws', n: 4, of: 12, c: 47, ok: true, say: 'learned, more levels, affordable' },
  { name: 'Long Wings', n: 6, of: 10, c: 975, ok: false, say: 'learned, more levels, too expensive' },
  { name: 'Refuel', n: 3, of: 3, c: 0, ok: false, say: 'completed' },
  { name: 'Golden Luck', n: 0, of: 6, c: 0, ok: false, shut: true, say: 'padlocked' },
]
const X = 16, TY = 62, BY = 76, STEP = 28, RX = 428, RY = 26, PY = 24, CW = 196, CH = 17, NAME = 22, LX = 214, HH = 178, BG = '#0c1211', TABS = ['Anatomy', 'Instinct', 'Appetite'], TINT = blend(UI.panel, UI.accent, .3)
const part = (it: It) => it.n > 0 && it.n < it.of, after = (it: It, x: number) => x + NAME + 5 + width(it.name)
const pips = (g: Ctx, it: It, x: number, y: number, w: number, h: number) => {
  for (let i = 0; i < it.of; i++) g.fillStyle = i < it.n ? UI.accent : UI.line, g.fillRect(x + i * (w + 1), y, w, h)
}
const fill = (g: Ctx, it: It, x: number, y: number, w: number) => {
  if (!it.n) return
  g.fillStyle = UI.line
  g.fillRect(x, y, w, 2)
  g.fillStyle = UI.accent
  g.fillRect(x, y, Math.round(w * it.n / it.of), 2)
}

const LOOKS: Look[] = [
  { title: 'Today', says: 'Nothing on the icon tells a never learned upgrade from one with levels left; the Lair shows a gray count after the name.' },
  {
    title: 'Level number on the icon', says: 'A learned upgrade wears its level as a small green number on the corner of its icon; a never learned one has none.', count: UI.accent,
    over(g, it, x, y) {
      const s = String(it.n), w = width(s) + 4
      if (!part(it)) return
      box(g, x + 19 - w, y + 10, w, 9, UI.accent, UI.accent)
      text(g, s, x + 21 - w, y + 18, UI.panel)
    },
  },
  {
    title: 'Level pips', says: 'One pip a level under the icon, green when owned and dark when still to buy, so a never learned upgrade shows all dark pips.', count: '',
    over(g, it, x, y) {
      const w = it.of < 5 ? 3 : it.of < 8 ? 2 : 1
      pips(g, it, x + 8 - (it.of * (w + 1) - 1 >> 1), y + 18, w, 2)
    },
    row: (g, it, x, y) => pips(g, it, after(it, x), y + 6, 2, 5),
  },
  {
    title: 'Fill bar on the bottom edge', says: 'The bottom edge of a learned upgrade turns into a green bar that fills as levels are bought; a never learned one has a plain frame.',
    over: (g, it, x, y) => fill(g, it, x + 1, y + 15, 15),
    row: (g, it, x, y) => fill(g, it, x, y + CH - 2, CW),
  },
  {
    title: 'Owned frame', says: 'A learned upgrade gets a green inner frame and a tinted backing; a never learned one keeps the plain dark slot.',
    under(g, it, x, y) {
      if (!it.n) return
      g.fillStyle = UI.accent
      g.fillRect(x + 1, y + 1, 15, 15)
      g.fillStyle = TINT
      g.fillRect(x + 2, y + 2, 13, 13)
    },
    back(g, it, x, y) {
      if (!it.n) return
      g.fillStyle = TINT
      g.fillRect(x + 1, y + 1, CW - 2, CH - 2)
      g.fillStyle = UI.accent
      g.fillRect(x, y, 2, CH)
    },
  },
  {
    title: 'New marker', says: 'A never learned upgrade wears a gold dot (the word New in the Lair) until its first level is bought; learned ones have nothing.',
    over: (g, it, x, y) => it.n || it.shut || dot(g, x + 14, y - 1),
    row: (g, it, x, y) => it.n || it.shut || text(g, 'New', after(it, x), y + 12, UI.gold),
  },
]

const main = document.querySelector('main')!
LOOKS.forEach((o, k) => {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2><b>${k}</b>${o.title}</h2><p>${o.says}</p>`
  const c = sec.appendChild(mk(W, HH)), g = ctx(c)
  Object.assign(c.style, { width: W * 2 + 'px', height: HH * 2 + 'px' })
  g.fillStyle = BG
  g.fillRect(0, 0, W, HH)
  text(g, 'Shop bar in the hunt', X, 16, UI.dim)
  text(g, 'Lair list', RX, 16, UI.dim)
  TABS.reduce((sx, n, i) => {
    box(g, sx, TY, width(n) + 10, 15, i === 1 ? UI.gold : UI.line, UI.panel)
    text(g, n, sx + 5, TY + 11, i === 1 ? UI.gold : UI.dim)
    return sx + width(n) + 11
  }, X)
  panel(g, X, BY, ITEMS.length * STEP + 8, 48, UI.border, UI.night)
  ITEMS.forEach((it, j) => {
    const sx = X + 9 + j * STEP, y = RY + j * PY, done = it.n >= it.of, key = String.fromCharCode(65 + j), p = short(it.c)
    box(g, sx, BY + 4, 17, 17, done ? UI.accent : it.ok ? UI.border : UI.line, UI.panel)
    o.under?.(g, it, sx, BY + 4)
    g.globalAlpha = it.ok || done ? 1 : .4
    badge(g, it.name, sx + 2, BY + 6)
    g.globalAlpha = 1
    if (done) icon(g, 'tick', sx + 5, BY + 26, UI.accent)
    else if (it.shut) icon(g, 'lock', sx + 5, BY + 25, UI.faint)
    else text(g, p, sx + 9, BY + 33, it.ok ? UI.text : UI.dim, 'c')
    o.over?.(g, it, sx, BY + 4)
    text(g, key, sx + 9, BY + 62, UI.gold, 'c')
    text(g, key, LX, y + 12, UI.gold)
    text(g, it.say, LX + 12, y + 12, UI.dim)
    frame(g, RX, y, CW, CH, false)
    o.back?.(g, it, RX, y)
    badge(g, it.name, RX + 5, y + 2)
    text(g, it.name, RX + NAME, y + 12, done ? UI.dim : UI.text)
    if (it.shut) icon(g, 'lock', RX + CW - 13, y + 5, UI.faint)
    if (it.n && o.count !== '') text(g, `${it.n}/${it.of}`, after(it, RX), y + 12, o.count ?? UI.dim)
    o.row?.(g, it, RX, y)
    if (done || it.shut) return
    text(g, p, RX + CW - 7, y + 12, it.ok ? UI.text : UI.dim, 'r')
    orb(g, RX + CW - 12 - width(p), y + 8, it.ok ? '' : UI.dim)
  })
})
