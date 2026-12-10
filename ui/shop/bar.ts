import { sound } from '../../audio/player/sound'
import { short as brief } from '../../core/math/num'
import { shake } from '../../core/math/shake'
import { afford, buy as learn, price, progress, save, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { QUESTS } from '../../data/game/quests'
import { GOALS, SPECIAL } from '../../data/lair/open'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import type { Sim } from '../../world/hunt/sim'
import { noted } from '../lair/fresh'
import { full, listed, needs, seen, short } from '../lair/rules'
import { sorter } from '../lair/sort'
import { badge } from '../parts/badge'
import { icon } from '../parts/icons'
import { note } from '../parts/note'
import { box, panel } from '../parts/panel'
import { text, width } from '../text/text'
import { upgradeCard } from './card'
import { coming, preyRow } from './prey'
import { skills } from './skills'

const X = 90, TY = 304, BY = 318, STEP = 28, FIT = 18, BODY = 42, MW = 196, PREY = 'Prey', AWAY = 'Return to the Lair to learn this', OPEN = QUESTS.findIndex(q => q.gives && q.kind === 'ladybug')
const tri = (g: Ctx, x: number, y: number, way: number) => [0, 1, 2].forEach(i => (g.fillStyle = UI.text, way > 1 ? g.fillRect(x + i, y + 2 - i, 5 - 2 * i, 1) : way ? g.fillRect(way > 0 ? x + i : x + 2 - i, y + i, 1, 5 - 2 * i) : g.fillRect(x + i, y + i, 5 - 2 * i, 1)))

export const SLOTS = [X, TY, 170, H - TY]

export function shopBar(buy: () => void, learned: (name: string) => void) {
  const prey = preyRow(buy, TY), acts = skills()
  let on = PREY, from = 0, hot = -1, over = '', menu = false, pick = sorter(0, 0, 0), knob = -1, nudged = '', nudge = -9, mx = -1, my = -1, up = false, gone = 0
  const names = () => [...coming().length ? [PREY] : [], ...save.quest > OPEN ? listed(0, false).map(t => t.name) : []]
  const tab = () => names().includes(on) ? on : names()[0]
  const bill = (name: string) => short(name).length ? undefined : price(name)
  const items = () => (listed(0, false).find(t => t.name === tab())?.items ?? []).filter(it => !it.off && seen(0, tab(), it) && (save.all || !full(it.name)))
    .sort((a, b) => save.cheap && (bill(a.name) ?? Infinity) - (bill(b.name) ?? Infinity) || 0)
  const more = () => items().length > FIT, body = () => tab() === PREY ? prey.wide() : Math.min(FIT, items().length) * STEP + 8 + +more() * 18
  const spans = () => names().reduce<[string, number, number][]>((a, n) => [...a, [n, a.length ? a.at(-1)![1] + a.at(-1)![2] + 1 : X, width(n) + 10]], [])
  const end = () => (spans().at(-1)?.[1] ?? X) + (spans().at(-1)?.[2] ?? 0), keys = () => save.quest > OPEN ? [end() + 4, end() + 21] : [-99, end() + 4]
  const inY = (y: number, top: number, tall: number) => y >= top && y < top + tall, left = () => X + 4 + +more() * 9
  const slot = (x: number, y: number) => tab() !== PREY && inY(y, BY, BODY) && x >= left() && (x - left()) / STEP < Math.min(FIT, items().length) ? from + ((x - left()) / STEP | 0) : -1
  const clock = () => performance.now() / 1000, open = () => (!save.loose || up) && names().length > 0
  return {
    balk: prey.balk,
    cast: acts.cast,
    cancel: () => acts.cancel(),
    roll(d: number) {
      if (!open() || !more() || !inY(my, TY, H - TY) || mx < X || mx >= X + body()) return false
      from = Math.max(0, Math.min(items().length - FIT, from + d))
      return true
    },
    hover(x: number, y: number) {
      const was = hot, tabbed = over
      ;[mx, my, hot, over] = [x, y, -1, '']
      if (!names().length) return false
      if (save.loose && !up) return up = inY(y, H - 10, 10) && x >= X && x < X + 40
      const skill = acts.hover(x, y)
      gone = save.loose && !(x >= X - 8 && x < X + body() + acts.wide() + 16 && y >= TY - (menu ? 30 : 8)) ? gone || performance.now() : 0
      over = inY(y, TY, 15) ? spans().find(([, sx, w]) => x >= sx && x < sx + w)?.[0] ?? (keys().some(k => x >= k && x < k + 15) ? 'key' : '') : ''
      if (over && over !== tabbed) sound('hover')
      knob = menu ? pick.at(x, y) : -1
      if (tab() === PREY) return (prey.hover(x, y) && !(gone = 0)) || skill || !!over
      hot = slot(x, y)
      if (hot >= 0 && hot !== was) sound('tap')
      return skill || !!over || menu && pick.live(knob) || hot >= 0 && afford(bill(items()[hot].name))
    },
    click(x: number, y: number, b: number) {
      if (!names().length) return false
      if (!open()) return false
      if (acts.click(x, y, b)) return true
      if (menu && pick.live(knob)) return pick.flip(knob), from = 0, true
      const was = menu, [opts, fold] = keys(), it = items()[hot]
      menu = false
      if (inY(y, TY, 15) && x >= opts && x < opts + 15) return menu = !was, pick = sorter(Math.min(opts, W - MW - 4) + 7, Math.min(opts, W - MW - 4) + MW - 7, TY - 19), true
      if (inY(y, TY, 15) && x >= fold && x < fold + 15) return save.loose = !save.loose, up = true, store(), true
      if (over && over !== 'key') return [on, from] = [over, 0], true
      if (tab() === PREY) return prey.click(x, y)
      if (!it) return inY(y, BY, BODY) && x >= X && x < X + body()
      const c = bill(it.name)
      if (short(it.name).length || SPECIAL.includes(it.name)) [nudged, nudge] = [it.name, clock()], sound('tired')
      else if (!c || !afford(c)) sound('tired')
      else learn(it.name), noted(it.name), sound('buy'), progress(GOALS[it.name] ?? ''), store(), learned(it.name)
      return true
    },
    draw(g: Ctx, sim: Sim) {
      if (!names().length) return
      acts.watch(sim)
      if (gone && performance.now() - gone > 350) [up, gone, menu] = [false, 0, false]
      if (!open()) return panel(g, X, H - 10, 40, 14, UI.line, UI.panel), tri(g, X + 18, H - 7, 2)
      const [opts, fold] = keys(), list = items(), w = body()
      from = Math.max(0, Math.min(from, list.length - FIT))
      for (const [n, sx, sw] of spans()) {
        box(g, sx, TY, sw, 15, n === tab() ? UI.gold : n === over ? UI.border : UI.line, UI.panel)
        text(g, n, sx + 5, TY + 11, n === tab() ? UI.gold : n === over ? UI.text : UI.dim)
      }
      if (opts > 0) {
        box(g, opts, TY, 15, 15, menu ? UI.gold : UI.line, UI.panel)
        g.fillStyle = menu ? UI.gold : UI.text
        for (const dy of [4, 7, 10]) g.fillRect(opts + 4, TY + dy, 7, 1)
      }
      box(g, fold, TY, 15, 15, save.loose ? UI.line : UI.gold, UI.panel)
      icon(g, 'lock', fold + 4, TY + 4, save.loose ? UI.faint : UI.gold)
      panel(g, X, BY, w, BODY + 6, UI.border, UI.night)
      if (tab() === PREY) prey.draw(g, X, BY)
      else list.slice(from, from + FIT).forEach((it, j) => {
        const sx = left() + j * STEP + 5 + (it.name === nudged ? shake(clock() - nudge, .24) : 0), c = bill(it.name), ok = afford(c), done = full(it.name), shut = short(it.name).length > 0 || SPECIAL.includes(it.name)
        box(g, sx, BY + 4, 17, 17, from + j === hot ? UI.gold : done ? UI.accent : ok ? UI.border : UI.line, UI.panel)
        g.globalAlpha = ok || done ? 1 : .4
        badge(g, it.name, sx + 2, BY + 6)
        g.globalAlpha = 1
        if (done) icon(g, 'tick', sx + 5, BY + 26, UI.accent)
        else if (shut) icon(g, 'lock', sx + 5, BY + 25, UI.faint)
        else if (c) text(g, brief(c), sx + 9, BY + 33, from + j === hot ? UI.gold : ok ? UI.text : UI.dim, 'c')
      })
      if (tab() !== PREY && from > 0) tri(g, X + 4, BY + 10, -1)
      if (tab() !== PREY && from + FIT < list.length) tri(g, X + w - 7, BY + 10, 1)
      if (acts.wide()) panel(g, X + w + 6, BY, acts.wide(), BODY + 6, UI.border, UI.night)
      acts.draw(g, sim, X + w + 6, BY)
    },
    tips(g: Ctx) {
      acts.over(g)
      if (!open()) return
      if (over === 'key' && mx >= keys()[1]) note(g, [save.loose ? 'Hides when the pointer leaves' : 'Locked open'], keys()[1], TY - 4, false, true)
      const it = items()[hot], c = it && bill(it.name)
      if (tab() === PREY) prey.over(g)
      else if (it) upgradeCard(g, it, tab() === 'Anatomy', left() + (hot - from) * STEP + 14, TY - 4, c, afford(c), SPECIAL.includes(it.name) ? AWAY : short(it.name).length ? needs(it.name) : '')
      if (!menu) return
      panel(g, Math.min(keys()[0], W - MW - 4), TY - 24, MW, 22, UI.faint, UI.panel)
      pick.draw(g, knob)
    },
  }
}
