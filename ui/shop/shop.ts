import { sound } from '../../audio/player/sound'
import { shake } from '../../core/math/shake'
import { afford, buy, level, price, progress, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { FOREST, UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { FIRST, FREE, GOALS, LESSON, REQUIRES } from '../../data/shop/open'
import { brackets, pulse } from '../parts/brackets'
import { dot } from '../parts/dot'
import { frame } from '../parts/frame'
import { icon } from '../parts/icons'
import { note } from '../parts/note'
import { side as turn } from '../parts/side'
import { text, width } from '../text/text'
import { about } from './about'
import { emblem } from './emblem'
import { noted, novel, spot } from './fresh'
import { head } from './head'
import { CH, CW, row } from './row'
import { early as fresh, listed, seen, veiled as hid } from './rules'
import { skill } from './skill'
import { stats } from './stats'

const L = 32, R = W - L, PX = CW + 12, PY = 20, TOP = 98, ROWS = 10, SIDE = L + PX * 2 + 8, GAP = 26, BW = 96, BH = 20, BY = H - 40
const SECRET = 'Pink: hidden from players', TITLES = ['Lair', 'Evolution']
const TIER = (i: number) => 'Tier ' + (i + 1), STEP = width(TIER(0)) + GAP, PIN = 14, LOOK = .4

export function shop(peek = import.meta.env.DEV) {
  let shown = false, held = false, pin = false, eyed = 0, nudged = -1, nudge = -9, side = 0, tab = 0, tier = 0, hot = -1, over = -1, rung = -1, go = false, led = false, freed = -9, miss = -9, pass = 0, then: (() => void) | undefined
  const kept = <T>(make: () => T) => {
    let at = -1, v: T
    return () => at === pass ? v : (at = pass, v = make())
  }
  const table = stats(432, 110), body = () => tabs()[tab].name === 'Anatomy', born = () => tabs()[tab].name === 'Instinct'
  const early = () => fresh(side), veiled = (name: string) => hid(side, name), tabs = kept(() => listed(side, peek)), known = (name = '') => seen(side, tabs()[tab].name, tier, name)
  const tiers = kept(() => Math.max(...tabs()[tab].items.map(it => it.tier))), split = () => tiers() > 0 && (peek || !early())
  const all = () => tabs()[tab].items.filter(it => !it.tier || it.tier === tier + 1).slice(0, ROWS * 2), spots = kept(() => tabs().map((_, i) => tabs().slice(0, i).reduce((x, c) => x + width(c.name) + GAP, L)))
  const items = kept(() => [...all().filter(it => known(it.name)), ...all().filter(it => peek && !known(it.name))])
  const cell = (i: number, d = +(tiers() > 0)) => [L + (i / (ROWS - d) | 0) * PX, TOP + (i % (ROWS - d) + d) * PY]
  const short = (name = '') => (REQUIRES[name] ?? []).filter(n => !level(n)), needs = (name: string) => `Requires ${REQUIRES[name].join(' and ')}`
  const closed = (i: number) => !known(items()[i]?.name) || short(items()[i]?.name).length > 0
  const cost = (i: number) => closed(i) ? undefined : price(items()[i]?.name), can = (i: number) => afford(cost(i))
  const inside = (x: number, y: number, bx: number, by: number, w: number, h: number) => x >= bx && x < bx + w && y >= by && y < by + h
  const clock = () => performance.now() / 1000, jig = (at: number) => shake(clock() - at, .24), slot = (i: number) => [spots()[i] - 6, 54, width(tabs()[i].name) + 12, 22]
  const must = () => {
    if (early()) for (const [where, name] of LESSON) if (!level(name) && afford(price(name)))
      return tabs()[tab].name === where ? [...cell(items().findIndex(it => it.name === name)), CW, CH] : slot(tabs().findIndex(t => t.name === where))
  }
  const spent = () => early() && !Object.values(FIRST).flat().some(name => afford(price(name)))
  const shut = () => {
    shown = false
    if (!side) spot(false)
    then?.()
  }
  return {
    shown: () => shown,
    open(s: number, done?: () => void) {
      ;[shown, side, tab, tier, hot, led, freed, miss, then] = [true, s, 0, 0, -1, false, -9, -9, done]
      if (!s) spot()
    },
    hover(x: number, y: number) {
      pass++
      const was = hot, m = must()
      hot = items().findIndex((_, i) => inside(x, y, cell(i)[0], cell(i)[1], CW, CH))
      held = !!m && !inside(x, y, m[0], m[1], m[2], m[3])
      if (held) x = y = -1
      if (hot !== was) eyed = clock()
      if (hot >= 0 && hot !== was) sound('tap')
      if (hot >= 0 && !side && clock() - eyed >= LOOK) noted(items()[hot].name)
      pin = hot >= 0 && inside(x, y, cell(hot)[0] + CW - 15, cell(hot)[1] + 3, 11, 11)
      const [tabbed, stepped, gone] = [over, rung, go]
      over = tabs().findIndex((_, i) => inside(x, y, slot(i)[0], 54, slot(i)[2], 22))
      rung = split() && inside(x, y, L - 6, TOP, (peek ? tiers() : FREE) * STEP, CH) && (x - L + 6) % STEP < STEP - GAP + 12 ? (x - L + 6) / STEP | 0 : -1
      go = inside(x, y, R - BW, BY, BW, BH)
      if (over >= 0 && over !== tabbed || rung >= 0 && rung !== stepped || go && !gone) sound('hover')
      table.hover(body() ? x : -1, y)
      return go || over >= 0 || rung >= 0 || !held && can(hot)
    },
    click() {
      pass++
      if (over >= 0) [tab, tier, hot] = [over, 0, -1]
      else if (rung >= 0) [tier, hot] = [rung, -1]
      else if (hot >= 0 && !held && short(items()[hot].name).length) [nudged, nudge] = [hot, clock()]
      else if (hot >= 0 && !held && !can(hot)) cost(hot) === undefined || sound('tired')
      else if (hot >= 0 && !held) buy(items()[hot].name), side || spot(false), sound('buy'), progress(GOALS[items()[hot].name] ?? '', true), store()
      else if (go) shut()
      else if (must()) miss = clock()
    },
    key(k: string) {
      pass++
      if (must()) return true
      const d = turn(k)
      if (d) [tab, tier, hot] = [(tab + d + tabs().length) % tabs().length, 0, -1]
      else if (k === 'Escape' || k === 'Enter' || k === ' ') shut()
      return true
    },
    draw(g: Ctx) {
      if (!shown) return
      pass++
      const pick = items()[hot], mark = emblem()
      g.fillStyle = UI.night
      g.fillRect(0, 0, W, H)
      if (born()) skill(g, pick?.name)
      else if (body()) table.draw(g, pick?.name)
      else g.drawImage(mark, SIDE + (R - SIDE - mark.width >> 1), 40)
      head(g, TITLES[side], side, L, R)
      tabs().forEach((c, i) => {
        text(g, c.name, spots()[i], 68, veiled(c.name) ? FOREST.pink : i === tab ? UI.text : i === over ? UI.border : UI.dim)
        g.fillStyle = UI.gold
        if (i === tab) g.fillRect(spots()[i], 72, width(c.name), 1)
        if (!side && i !== tab && c.items.some(it => novel(it.name))) dot(g, spots()[i] + width(c.name) + 2, 58)
      })
      if (!side) icon(g, 'lock', spots()[tabs().length - 1] + width(tabs()[tabs().length - 1].name) + GAP, 61, UI.faint)
      text(g, tabs()[tab].note, L, 88, UI.dim)
      if (split()) for (let i = 0; i < tiers(); i++) {
        const shut = i >= FREE, x = L + i * STEP
        text(g, TIER(i), x, TOP + 12, early() || shut && peek ? FOREST.pink : shut ? UI.faint : i === tier ? UI.text : i === rung ? UI.border : UI.dim)
        g.fillStyle = UI.gold
        if (i === tier) g.fillRect(x, TOP + 16, width(TIER(i)), 1)
        if (shut && !early()) icon(g, 'lock', x + width(TIER(i)) + 4, TOP + 5, UI.faint)
      }
      if (early()) for (let i = FREE; i < tiers(); i++) icon(g, 'lock', L + (i - FREE) * PIN + +split() * tiers() * STEP, TOP + 5, UI.faint)
      items().forEach((it, i) => {
        const shut = known(it.name) && short(it.name).length > 0
        row(g, it, ...cell(i) as [number, number], i === hot && !held && !shut, known(it.name), cost(i), can(i), shut, i === nudged ? jig(nudge) : 0)
        if (!side && novel(it.name)) text(g, 'New', cell(i)[0] + 12 + width(it.name), cell(i)[1] + 12, UI.gold)
      })
      if (pick) about(g, pick, SIDE, R - SIDE, born() && level(pick.name) > 0, short(pick.name).length ? needs(pick.name) : '')
      if (pin && pick && short(pick.name).length) note(g, [needs(pick.name)], cell(hot)[0] + CW, cell(hot)[1] + CH + 2, true)
      if (body()) table.tip(g)
      if (tabs().some(t => veiled(t.name))) text(g, SECRET, L, BY + 14, FOREST.pink)
      const m = must(), t = clock(), near = pulse(t), back = [R - BW, BY, BW, BH]
      if (m) brackets(g, m, near, jig(miss))
      else if (led) freed = t
      led = !!m
      if (spent()) brackets(g, back, near)
      else if (t - freed < .9 && (t - freed) % .3 < .18) for (const r of [slot(tabs().findIndex((c, i) => i !== tab && !veiled(c.name))), back]) brackets(g, r, 2)
      frame(g, R - BW, BY, BW, BH, go)
      text(g, side ? 'Continue' : 'Return', R - BW / 2, BY + 14, go ? UI.gold : UI.text, 'c')
    },
  }
}
