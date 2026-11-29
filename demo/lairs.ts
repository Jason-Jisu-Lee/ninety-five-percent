import { afford, grow, level, price, save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { DEEP, REQUIRES } from '../data/shop/open'
import { frame } from '../ui/parts/frame'
import { icon, orb } from '../ui/parts/icons'
import { fill } from '../ui/shop/fill'
import { row } from '../ui/shop/row'
import { listed, seen } from '../ui/shop/rules'
import { stats } from '../ui/shop/stats'
import { text, width } from '../ui/text/text'
import { wrap } from '../ui/text/wrap'
import { place } from '../world/place/place'

Object.assign(save, { quest: 10, fed: true, started: true, blood: 137, levels: { 'Sharp Jaws': 2, 'Long Wings': 1, Dart: 1, Ambush: 1 } })
grow()

const ZOOM = 2, HOT = 'Long Wings', SAY = 'Grant it eyes, grant it wings'
const TABS = listed(0, false).map(t => t.name), ITEMS = listed(0, false)[0].items.filter(it => seen(0, 'Anatomy', it.name))
const short = (name: string) => (REQUIRES[name] ?? []).some(n => level(n) < (DEEP[name] ?? 1))
const lines = (name: string, wide: number) => fill(name, ITEMS.find(it => it.name === name)!.text).split('. ').flatMap(s => wrap(s.charAt(0).toUpperCase() + s.slice(1), wide))
const rule = (g: Ctx, x: number) => {
  g.fillStyle = UI.line
  g.fillRect(x, 28, 1, 304)
}

function lair(g: Ctx, see: number) {
  const n = String(Math.round(save.blood))
  g.drawImage(place().art, 0, 0)
  g.globalAlpha = 1 - see
  g.fillStyle = UI.night
  g.fillRect(0, 0, W, H)
  g.globalAlpha = 1
  text(g, 'Lair', 32, 48, UI.text, undefined, undefined, 2)
  TABS.forEach((name, i) => {
    const y = 86 + i * 24
    g.fillStyle = UI.gold
    if (!i) g.fillRect(32, y - 10, 2, 14)
    text(g, name, 42, y, i ? UI.dim : UI.text)
  })
  icon(g, 'lock', 42, 86 + TABS.length * 24 - 8, UI.faint)
  text(g, n, 118, 322, UI.text, 'r', undefined, 2)
  orb(g, 110 - width(n) * 2, 315)
  rule(g, 136)
  text(g, SAY, 158, 48, UI.dim)
  ITEMS.forEach((it, i) => {
    const shut = short(it.name), cost = shut ? undefined : price(it.name)
    row(g, it, 158, 64 + i * 24, it.name === HOT, true, cost, afford(cost), shut, 0)
  })
  rule(g, 364)
  stats(388, 44).draw(g, HOT)
  text(g, HOT, 388, 168, UI.gold)
  lines(HOT, 220).forEach((l, i) => text(g, l, 388, 184 + i * 11, UI.text))
  frame(g, 512, 312, 96, 20, false)
  text(g, 'Return', 560, 326, UI.text, 'c')
}

for (const [name, see] of [['1', .06], ['2', .12], ['3', .2]] as const) {
  const fig = document.createElement('figure'), cap = document.createElement('figcaption'), art = mk(W, H), show = mk(W * ZOOM, H * ZOOM)
  cap.innerHTML = `${name} <span>${Math.round(see * 100)}% see-through</span>`
  lair(ctx(art), see)
  const s = ctx(show)
  s.imageSmoothingEnabled = false
  s.drawImage(art, 0, 0, show.width, show.height)
  fig.append(cap, show)
  document.querySelector('main')!.append(fig)
}
