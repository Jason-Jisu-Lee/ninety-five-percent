import { clamp } from '../core/math/clamp'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR } from '../data/dragonfly/colors'
import { LAIR } from '../data/look/lair'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { blood } from '../ui/blood/blood'
import { nav } from '../ui/nav/nav'
import { smooth } from '../ui/nav/smooth'
import { badge } from '../ui/parts/badge'
import { banner } from '../ui/parts/banner'
import { brackets, pulse } from '../ui/parts/brackets'
import { disc } from '../ui/parts/disc'
import { icon, orb } from '../ui/parts/icons'
import { box, panel } from '../ui/parts/panel'
import { SPOT } from '../ui/recall/button'
import { text, width } from '../ui/text/text'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'

type Show = (g: Ctx, t: number) => number[]

const main = document.querySelector('main')!, bar = nav([0, 0, 0, 0].map(() => () => {})), fly = wear(COLOR), X = 90, TY = 304, BY = 318, LOOP = 8, AT = 1.5, EDGE = 24 + width('420') + width('+99') + 10
const TABS = ['Prey', 'Anatomy', 'Instinct', 'Swarm', 'Appetite', 'Wildlife'], GIFT = 'Unlock the ability to visit the Lair at any time', LINE = 'Upgrades can now be bought here at any time'
const spans = TABS.reduce<number[][]>((a, n) => [...a, [a.length ? a.at(-1)![0] + a.at(-1)![1] + 1 : X, width(n) + 10]], []), END = spans.at(-1)![0] + spans.at(-1)![1]
const shows: [Ctx, Show][] = []

function tab(g: Ctx, i: number, a = 1, dy = 0, lit = false) {
  if (a <= 0) return
  g.globalAlpha = a
  box(g, spans[i][0], TY + dy, spans[i][1], 15, lit ? UI.gold : i ? UI.line : UI.gold, UI.panel)
  text(g, TABS[i], spans[i][0] + 5, TY + 11 + dy, lit || !i ? UI.gold : UI.dim)
  g.globalAlpha = 1
}

function base(g: Ctx, done: boolean) {
  g.drawImage(place().art, 0, 0)
  for (const [x, y, ang] of [[392, 150, .4], [468, 226, 2.4]]) {
    const head = ((Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings) + DF.headings) % DF.headings, [spr, sh] = fly(head, 0), half = spr.width >> 1
    g.drawImage(sh, x + 7 - half, y - half)
    g.drawImage(spr, x - half, y - 10 - half)
  }
  blood(g, 420, false, false)
  box(g, EDGE, 7, 17, 17, UI.line, UI.panel)
  badge(g, 'Dart', EDGE + 2, 9)
  bar.draw(g, false, false)
  smooth(g)
  text(g, done ? 'Hatch a second Dragonfly at the Lair' : 'Kill 1 Ladybug', W - 8, 41, UI.text, 'r', UI.panel)
  text(g, done ? '+300' : GIFT, W - 8, 54, UI.gold, 'r', UI.panel)
  if (done) orb(g, W - 14 - width('+300'), 50, '', UI.panel)
  disc(g, SPOT[0], SPOT[1], 16, UI.line)
  LAIR.forEach((line, j) => [...line].forEach((ch, i) => {
    if (ch === '.') return
    g.fillStyle = ch === 's' ? '#a8a294' : UI.text
    for (const x of i ? [SPOT[0] - i, SPOT[0] + i] : [SPOT[0]]) g.fillRect(x, SPOT[1] - 11 + j, 1, 1)
  }))
  panel(g, X, BY, 258, 48, UI.border, UI.night)
  ;[['Butterfly', '100', 1], ['June Beetle', '180', 0]].forEach(([name, cost, on], i) => {
    const x = X + 4 + i * 66
    box(g, x, BY + 6, 64, 30, on ? UI.gold : UI.line, UI.panel)
    text(g, name as string, x + 5, BY + 17, on ? UI.gold : UI.dim)
    text(g, cost as string, x + 59, BY + 31, on ? UI.text : UI.dim, 'r')
    orb(g, x + 54 - width(cost as string), BY + 27, on ? '' : UI.dim)
  })
  ;[0, 1, 2].forEach(i => (box(g, X + 136 + i * 22, BY + 6, 20, 30, UI.line, UI.panel), icon(g, 'lock', X + 143 + i * 22, BY + 17, UI.faint)))
  tab(g, 0)
}

function keys(g: Ctx, a: number) {
  if (a <= 0) return
  g.globalAlpha = a
  box(g, END + 4, TY, 15, 15, UI.line, UI.panel)
  g.fillStyle = UI.text
  for (const dy of [4, 7, 10]) g.fillRect(END + 8, TY + dy, 7, 1)
  box(g, END + 21, TY, 15, 15, UI.gold, UI.panel)
  icon(g, 'lock', END + 25, TY + 4, UI.gold)
  g.globalAlpha = 1
}

function option(title: string, about: string, show: (g: Ctx, u: number) => void) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  const c = sec.appendChild(mk(W * 2, H * 2)), g = ctx(c)
  g.scale(2, 2)
  g.imageSmoothingEnabled = false
  shows.push([g, (to, t) => (base(to, t >= AT), t >= AT && show(to, t - AT), [])])
}

option('<b>1</b>Tabs pop in', 'The five category tabs drop in one after another, each with the game\'s cork pop, then the whole row flashes gold once. No words.', (g, u) => {
  for (let i = 1; i < 6; i++) {
    const v = clamp((u - (i - 1) * .22) / .18)
    tab(g, i, v, Math.round((1 - v) * -5), u < 1.9 && u > (i - 1) * .22)
  }
  keys(g, clamp((u - 1.2) / .3))
})

option('<b>2</b>Gold title', 'The tabs appear and a gold title shows across the screen for a few seconds, the same way "Stronger enemies" does, with brackets pulsing around the bar.', (g, u) => {
  for (let i = 1; i < 6; i++) tab(g, i)
  keys(g, 1)
  if (u > 5) return
  brackets(g, [X - 2, TY - 2, END - X + 42, H - TY], pulse(u))
  banner(g, 'The Lair comes to you', [LINE], u, 5)
})

option('<b>3</b>The reward flies in', 'The gold reward line leaves the objective, flies down to the bar and lands on it; the tabs unfold from where it lands and the row flashes gold.', (g, u) => {
  const k = clamp(u / .9), e = k * k * (3 - 2 * k), land = u - .9
  if (k < 1) {
    g.globalAlpha = 1 - e * .3
    text(g, GIFT, Math.round(W - 8 - width(GIFT) + (X + 40 - (W - 8 - width(GIFT))) * e), Math.round(54 + (TY + 8 - 54) * e - Math.sin(e * Math.PI) * 30), UI.gold, undefined, UI.panel)
    g.globalAlpha = 1
    return
  }
  for (let i = 1; i < 6; i++) tab(g, i, clamp((land - (i - 1) * .1) / .15), 0, land < 1.1)
  keys(g, clamp((land - .6) / .3))
})

option('<b>4</b>Spotlight and a line', 'Everything but the bar dims for three seconds while the tabs fade in, and one line above the bar says what changed. The hunt keeps running under the dim.', (g, u) => {
  const a = clamp(Math.min(u / .4, (3.4 - u) / .5))
  g.globalAlpha = a * .6
  g.fillStyle = UI.night
  g.fillRect(0, 0, W, TY - 16)
  g.fillRect(0, TY - 16, X - 4, H)
  g.fillRect(END + 42, TY - 16, W, H)
  g.globalAlpha = 1
  for (let i = 1; i < 6; i++) tab(g, i, clamp((u - .3) / .5))
  keys(g, clamp((u - .3) / .5))
  g.globalAlpha = a
  text(g, LINE, X, TY - 6, UI.gold, undefined, UI.panel)
  g.globalAlpha = 1
})

const still = new URLSearchParams(location.search).get('t')

function frame(ms: number) {
  const t = still ? +still : ms / 1000 % LOOP
  for (const [g, show] of shows) show(g, t)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
