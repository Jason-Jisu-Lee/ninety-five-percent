import { afford, grow, level, price, save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { DEEP, REQUIRES } from '../data/shop/open'
import { UPGRADES } from '../data/shop/upgrades'
import { frame } from '../ui/parts/frame'
import { icon, orb } from '../ui/parts/icons'
import { box } from '../ui/parts/panel'
import { emblem } from '../ui/shop/emblem'
import { fill } from '../ui/shop/fill'
import { row } from '../ui/shop/row'
import { listed, seen } from '../ui/shop/rules'
import { shop } from '../ui/shop/shop'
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

const rows = (g: Ctx, x: number, y: number, pitch = 20) => ITEMS.forEach((it, i) => {
  const shut = short(it.name), cost = shut ? undefined : price(it.name)
  row(g, it, x, y + i * pitch, it.name === HOT, true, cost, afford(cost), shut, 0)
})
const purse = (g: Ctx, right: number, y: number) => {
  const n = String(Math.round(save.blood))
  text(g, n, right, y, UI.text, 'r', undefined, 2)
  orb(g, right - width(n) * 2 - 8, y - 7)
}
const across = (g: Ctx, x: number, y: number) => {
  TABS.forEach((name, i) => {
    text(g, name, x, y, i ? UI.dim : UI.text)
    g.fillStyle = UI.gold
    if (!i) g.fillRect(x, y + 4, width(name), 1)
    x += width(name) + 26
  })
  icon(g, 'lock', x, y - 7, UI.faint)
}
const about = (g: Ctx, x: number, y: number, wide: number) => {
  text(g, HOT, x, y, UI.gold)
  lines(HOT, wide).forEach((l, i) => text(g, l, x, y + 16 + i * 11, UI.text))
}
const button = (g: Ctx, x: number, y: number) => {
  frame(g, x, y, 96, 20, false)
  text(g, 'Return', x + 48, y + 14, UI.text, 'c')
}
const rule = (g: Ctx, x: number, y: number, w: number, h = 1) => {
  g.fillStyle = UI.line
  g.fillRect(x, y, w, h)
}
const dark = (g: Ctx) => {
  g.fillStyle = UI.night
  g.fillRect(0, 0, W, H)
}

const LAYOUTS: [name: string, note: string, draw: (g: Ctx) => void][] = [
  ['Now', 'the Lair as it is in the game', g => {
    const lair = shop(false)
    lair.open(0)
    lair.hover(60, 145)
    lair.draw(g)
  }],
  ['1 Window over the pond', 'a smaller Lair window; the pond stays visible around it, so nothing looks empty', g => {
    g.drawImage(place().art, 0, 0)
    g.globalAlpha = .62
    dark(g)
    g.globalAlpha = 1
    box(g, 78, 44, 484, 272, UI.faint, UI.night)
    text(g, 'Lair', 94, 72, UI.text, undefined, undefined, 2)
    purse(g, 546, 72)
    rule(g, 94, 82, 452)
    across(g, 94, 100)
    rows(g, 94, 116)
    stats(370, 104).draw(g, HOT)
    about(g, 370, 214, 176)
    button(g, 450, 284)
  }],
  ['2 Tabs down the side', 'categories stacked on the left use the full height; list in the middle, details on the right', g => {
    dark(g)
    text(g, 'Lair', 32, 48, UI.text, undefined, undefined, 2)
    TABS.forEach((name, i) => {
      const y = 86 + i * 24
      g.fillStyle = UI.gold
      if (!i) g.fillRect(32, y - 10, 2, 14)
      text(g, name, 42, y, i ? UI.dim : UI.text)
    })
    icon(g, 'lock', 42, 86 + TABS.length * 24 - 8, UI.faint)
    purse(g, 118, 322)
    rule(g, 136, 28, 1, 304)
    text(g, SAY, 158, 48, UI.dim)
    rows(g, 158, 64, 24)
    rule(g, 364, 28, 1, 304)
    stats(388, 44).draw(g, HOT)
    about(g, 388, 168, 220)
    button(g, 512, 312)
  }],
  ['3 Cards', 'each upgrade is a card that shows what it does, its levels and its price without pointing at it', g => {
    dark(g)
    text(g, 'Lair', 32, 38, UI.text, undefined, undefined, 2)
    across(g, 110, 36)
    purse(g, 608, 38)
    rule(g, 32, 48, 576)
    ITEMS.forEach((it, i) => {
      const x = 32 + i % 3 * 130, y = 62 + (i / 3 | 0) * 84, hot = it.name === HOT, shut = short(it.name), n = level(it.name), of = UPGRADES[it.name][2].length, cost = String(price(it.name) ?? '')
      frame(g, x, y, 122, 76, hot)
      text(g, it.name, x + 8, y + 15, hot ? UI.gold : UI.text)
      lines(it.name, 106).slice(0, 3).forEach((l, j) => text(g, l, x + 8, y + 30 + j * 11, UI.dim))
      for (let p = 0; p < of; p++) {
        g.fillStyle = p < n ? UI.accent : UI.line
        g.fillRect(x + 8 + p * 6, y + 63, 4, 4)
      }
      if (shut) return icon(g, 'lock', x + 107, y + 60, UI.faint)
      text(g, cost, x + 114, y + 68, afford(+cost) ? UI.text : UI.dim, 'r')
      orb(g, x + 109 - width(cost), y + 64, afford(+cost) ? '' : UI.dim)
    })
    stats(432, 66).draw(g, HOT)
    button(g, 512, 320)
  }],
  ['4 Dragonfly in the middle', 'the dragonfly and its stats sit in the center as the thing you are building', g => {
    const mark = emblem()
    dark(g)
    text(g, 'Lair', 32, 38, UI.text, undefined, undefined, 2)
    purse(g, 608, 38)
    rule(g, 32, 48, 576)
    across(g, 32, 68)
    rows(g, 32, 86)
    g.drawImage(mark, 234 + (188 - mark.width >> 1), 58)
    stats(240, 228).draw(g, HOT)
    about(g, 448, 110, 160)
    button(g, 512, 320)
  }],
  ['5 Tall rows', 'every row shows what the upgrade does, so the list fills the screen and needs no pointing', g => {
    dark(g)
    text(g, 'Lair', 32, 38, UI.text, undefined, undefined, 2)
    across(g, 110, 36)
    purse(g, 608, 38)
    rule(g, 32, 48, 576)
    ITEMS.forEach((it, i) => {
      const y = 62 + i * 34, hot = it.name === HOT, shut = short(it.name), n = level(it.name), of = UPGRADES[it.name][2].length, cost = String(price(it.name) ?? '')
      frame(g, 32, y, 372, 29, hot)
      text(g, it.name, 40, y + 13, hot ? UI.gold : UI.text)
      if (n) text(g, `${n}/${of}`, 46 + width(it.name), y + 13, UI.dim)
      text(g, lines(it.name, 999)[0], 40, y + 24, UI.dim)
      if (shut) return icon(g, 'lock', 388, y + 11, UI.faint)
      text(g, cost, 396, y + 18, afford(+cost) ? UI.text : UI.dim, 'r')
      orb(g, 391 - width(cost), y + 14, afford(+cost) ? '' : UI.dim)
    })
    stats(432, 62).draw(g, HOT)
    button(g, 512, 320)
  }],
]

for (const [name, note, draw] of LAYOUTS) {
  const fig = document.createElement('figure'), cap = document.createElement('figcaption'), art = mk(W, H), show = mk(W * ZOOM, H * ZOOM)
  cap.innerHTML = `${name} <span>${note}</span>`
  draw(ctx(art))
  const s = ctx(show)
  s.imageSmoothingEnabled = false
  s.drawImage(art, 0, 0, show.width, show.height)
  fig.append(cap, show)
  document.querySelector('main')!.append(fig)
}
