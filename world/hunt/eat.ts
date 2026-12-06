import { num } from '../../core/math/num'
import { between } from '../../core/math/between'
import { own, progress, save } from '../../core/save/save'
import { DF } from '../../data/dragonfly/body'
import { BLEED, EXTRA, FIGHT, STREAK } from '../../data/dragonfly/fight'
import { FLY, STAMINA } from '../../data/dragonfly/flight'
import { PREY } from '../../data/enemies/enemies'
import { SWING } from '../../data/enemies/moves'
import { GHOST } from '../../data/game/ghost'
import { MIST } from '../../data/game/mist'
import { FOREST as C, ORB, UI } from '../../data/look/palette'
import { ease } from '../creatures/blow'
import { reach } from '../creatures/draw'
import { power, top } from '../creatures/ghost'
import type { Prey } from '../creatures/prey'
import type { Sim } from './sim'

const SIDES = [0, 2.1, -2.1, Math.PI, 1.05, -1.05, .5]

export function slay(s: Sim, h: Prey, t: number, x: number, y: number, bit = true, clean = false) {
  const { fx, crew, herd } = s, k = PREY[h.kind]
  if (bit) {
    s.chain = own('streak') && s.since < STREAK.time ? Math.min(STREAK.step * (own('streak') + 1), s.chain + STREAK.step) : 0
    s.since = 0
    s.stamina = Math.min(100, s.stamina + own('fuel') * STAMINA.drain / own('stamina'))
  }
  const tenth = own('tenth') && ++herd.kills % EXTRA.tenth === 0, first = own('first') && !herd.firsts.has(h.kind)
  herd.firsts.add(h.kind)
  const pay = +((k.blood * (1 + own('greed')) * (h.gold ? own('rich') : 1) * (1 + +bit * s.chain) + own('bounty') + +clean * own('clean')) * (tenth ? 2 : 1) * (first ? 2 : 1) * (h.lure ? MIST.pay : 1) * (h.ghost ? GHOST.pay : 1)).toFixed(2)
  save.blood += pay
  save.earned += pay
  save.haul += pay
  save.best = Math.max(save.best, save.haul)
  save.caught[h.kind] = (save.caught[h.kind] ?? 0) + 1
  fx.hit(x, y, '+' + Math.round(pay), ORB['#'])
  progress(h.kind)
  if (bit && s.darted) progress('dart')
  s.prey.kill(h, t)
  crew.forEach(m => {
    if (m.held === h) m.held = null
    if (m.mark === h) m.mark = null
  })
  if (h === herd.mark) herd.mark = null
}

export function eat(s: Sim, h: Prey, dt: number, t: number) {
  const { fly, fx, crew, herd } = s, k = PREY[h.kind], [mx, my] = s.ahead(DF.mouth + reach(h) / DF.scale), marked = h === herd.mark, mult = 1 + +marked * own('lead') * EXTRA.mark, clip = Math.min(EXTRA.clip, s.clip + 1 >> 1) * own('clip'), sixth = +(s.clip === EXTRA.sixth - 1) * own('sixth') * (EXTRA.sixth - 1), bite = (own('power') * (1 + s.extra + sixth) + s.plus + clip) * mult, hit = Math.max(0, power(h) - own('armor'))
  const strike = () => {
    s.health -= hit
    s.hurt = FIGHT.flash
    fx.hit(fly.x, fly.y - fly.h * .7 - 16, '-' + num(hit), C.pink)
    return s.health <= 0
  }
  const up = ease(h.rise ?? 1), wind = SWING.hit * SWING.time
  fly.seek(fly.x, fly.y, 0, dt, SWING.low + (FLY.height - SWING.low) * up)
  const pack = crew.filter(m => m.held === h).sort((a, b) => a.took - b.took), j = pack.findIndex(m => m.fly === fly), off = Math.hypot(mx - fly.x, my - fly.y)
  if (j < 1) Object.assign(h, { x: mx, y: my, h: fly.h * up, ang: fly.ang + (k.power ? Math.PI : 0), rise: Math.min(1, (h.rise ?? 1) + dt / SWING.rise), swing: Math.min(1, (h.swing ?? 1) + dt / SWING.time) })
  else fly.ang = pack[0].fly.ang + SIDES[j % SIDES.length], [fly.x, fly.y] = [h.x - Math.cos(fly.ang) * off, h.y - Math.sin(fly.ang) * off]
  if (j < 1 && k.power && h.fights && up >= 1) {
    if (k.sting ? h.struck && !h.spent && h.swing! >= SWING.hit : (s.strike -= dt) <= 0) {
      [s.strike, h.spent] = [k.strike * between(FIGHT.jitter), true]
      if (strike()) return s.die()
    } else if (!k.sting && h.swing! >= 1 && s.strike <= wind) [h.swing, h.side] = [0, -(h.side ?? 1)]
  }
  if (k.grip && (s.hold += dt) > k.grip) {
    Object.assign(h, { free: FIGHT.free, bleed: own('bleed') * BLEED.time, fear: k.wind, tired: k.wind + k.tire, ang: fly.ang + (Math.random() - .5) * 2 })
    crew.forEach(m => m.held === h && (m.held = null))
    return
  }
  if (s.bite > 0) return
  const step = own('clip') > 0 && s.clip % 2 === 1 && s.clip < 2 * EXTRA.clip, base = own('power') * mult, math = (s.extra > 0 || s.plus > 0 || step || sixth > 0) && bite > base ? num(base) + '+' + num(bite - base) : ''
  s.twin = !s.twin && Math.random() < own('twice')
  s.bite = s.twin ? EXTRA.twice : s.bite + FIGHT.bite / own('bite')
  s.extra = s.plus = 0
  s.keen = false
  s.clip++
  const whole = h.hp >= top(h)
  h.hp -= bite
  h.flash = .1
  s.steps += +step
  fx.hit(mx, my - fly.h * .7 - 10, num(bite), UI.text, math)
  if (k.power && h.fights && k.sting && !h.struck && h.hp > 0 && h.hp <= k.sting) [h.struck, h.swing] = [true, 0]
  if (h.wings && h.hp <= 0) {
    fx.shed(mx, my, fly.h, k.wing)
    h.wings = false
  }
  if (h.hp <= 0) slay(s, h, t, mx, my - fly.h * .7 - 20, true, whole)
}
