import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { blood } from '../ui/blood/blood'
import { sweep } from '../ui/parts/disc'
import { icon } from '../ui/parts/icons'
import { box, panel } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { place } from '../world/place/place'

type Tip = (g: Ctx, words: string, x: number, y: number, right: boolean) => void

const GW = 186, GH = 92, ZOOM = 3, LAIR = 200

const frame = (w: number, h: number) => ({ w: w + 10, h: h + 7 })
const at = (x: number, w: number, right: boolean) => Math.round(right ? x - w : x)
const words = (g: Ctx, s: string, x: number, y: number, col = UI.text) => text(g, s, x + 5, y + 12, col)

const STYLES: [name: string, note: string, draw: Tip][] = [
  ['Now', 'light border, dark fill', (g, s, x, y, r) => {
    const { w, h } = frame(width(s), 11), l = at(x, w, r)
    box(g, l, y, w, h, UI.border, UI.panel)
    words(g, s, l, y)
  }],
  ['1 Plain', 'dark fill, no border', (g, s, x, y, r) => {
    const { w, h } = frame(width(s), 11), l = at(x, w, r)
    box(g, l, y, w, h, UI.panel, UI.panel)
    words(g, s, l, y)
  }],
  ['2 Soft edge', 'rounded corners, quiet gray border', (g, s, x, y, r) => {
    const { w, h } = frame(width(s), 11), l = at(x, w, r)
    panel(g, l, y, w, h, UI.faint, UI.panel)
    words(g, s, l, y)
  }],
  ['3 Pointer', 'dark fill with a small notch pointing at the thing', (g, s, x, y, r) => {
    const { w, h } = frame(width(s), 11), l = at(x, w, r), top = y + 3, tx = r ? l + w - 8 : l + 6
    g.fillStyle = UI.panel
    for (let i = 0; i < 3; i++) g.fillRect(tx + 2 - i, top - 3 + i, 1 + i * 2, 1)
    box(g, l, top, w, h, UI.panel, UI.panel)
    words(g, s, l, top)
  }],
  ['4 Gold top', 'dark fill, thin gold line along the top', (g, s, x, y, r) => {
    const { w, h } = frame(width(s), 11), l = at(x, w, r)
    box(g, l, y, w, h, UI.panel, UI.panel)
    g.fillStyle = UI.gold
    g.fillRect(l + 1, y, w - 2, 1)
    words(g, s, l, y)
  }],
  ['5 Lifted', 'dark fill with a soft shadow under it', (g, s, x, y, r) => {
    const { w, h } = frame(width(s), 11), l = at(x, w, r)
    g.globalAlpha = .45
    box(g, l + 1, y + 2, w, h, '#000', '#000')
    g.globalAlpha = 1
    box(g, l, y, w, h, UI.line, UI.panel)
    words(g, s, l, y)
  }],
  ['6 Words only', 'no box, outlined text like the objective', (g, s, x, y, r) => {
    const w = width(s), l = at(x, w + 4, r)
    text(g, s, l + 2, y + 10, UI.text, undefined, UI.panel)
  }],
]

function hud(g: Ctx, tip: Tip, show: 'blood' | 'dart') {
  g.drawImage(place().art, 0, 0, GW, 44, 0, 0, GW, 44)
  const edge = blood(g, 137, false, 0, 0, false), x0 = 24 + width('137') + width('+99') + 10
  ;[['dart', .45], ['wind', 0]].forEach(([art, part], i) => {
    const x = x0 + i * 15
    box(g, x, 9, 13, 13, UI.line, UI.panel)
    icon(g, art as 'dart' | 'wind', x + 2, 11, part ? UI.dim : UI.text)
    if (part) sweep(g, x + 6, 15, 5, 1, UI.text, 1 - +part, false)
  })
  if (show === 'blood') tip(g, 'Lifeblood', edge + 6, 6, false)
  else tip(g, 'Dart', x0, 25, false)
}

function lair(g: Ctx, tip: Tip) {
  g.fillStyle = UI.night
  g.fillRect(0, 48, GW * 2 + 4, GH - 48)
  ;[['Speed', '20 cm/s'], ['Stamina', '25'], ['Rest', '12%/s']].forEach(([label, v], i) => {
    const y = 60 + i * 10
    text(g, label, LAIR, y, i === 1 ? UI.accent : UI.text)
    text(g, v, LAIR + 96, y, UI.text, 'r')
  })
  tip(g, 'How long it can fly', LAIR - 8, 61, true)
}

function figure(name: string, note: string, tip: Tip) {
  const fig = document.createElement('figure'), cap = document.createElement('figcaption'), show = document.createElement('canvas')
  cap.innerHTML = `${name} <span>${note}</span>`
  const art = mk(GW * 2 + 4, GH), g = ctx(art)
  g.fillStyle = '#0a1312'
  g.fillRect(0, 0, art.width, art.height)
  for (const [i, part] of (['blood', 'dart'] as const).entries()) {
    const one = mk(GW, 44), c = ctx(one)
    hud(c, tip, part)
    g.drawImage(one, i * (GW + 4), 0)
  }
  lair(g, tip)
  Object.assign(show, { width: art.width * ZOOM, height: art.height * ZOOM })
  const s = show.getContext('2d')!
  s.imageSmoothingEnabled = false
  s.drawImage(art, 0, 0, show.width, show.height)
  fig.append(cap, show)
  document.querySelector('main')!.append(fig)
}

for (const [name, note, tip] of STYLES) figure(name, note, tip)
