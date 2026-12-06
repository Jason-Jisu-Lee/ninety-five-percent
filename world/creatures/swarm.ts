import { own } from '../../core/save/save'
import { PREY, type Kind } from '../../data/enemies/enemies'
import { CARRY, SWARM } from '../../data/game/map'
import { GHOST } from '../../data/game/ghost'
import { MIST } from '../../data/game/mist'
import { H, W } from '../../data/look/screen'
import { haunt } from './ghost'
import { heal } from './heal'
import { move } from './move'
import { place, where } from '../place/place'
import { errand, type Prey } from './prey'

const FAR = { x: -999, y: -999 }

type Mist ={ kind: Kind; x: number; y: number; from: number; until: number; done: boolean }

export function swarm(kinds: Kind[]) {
  const R = Math.random, list: Prey[] = [], due: { kind: Kind; at: number; lure?: boolean }[] = [], have = new Set<Kind>()
  let now = 0, mist: Mist | null = null, next = -1, haunted = -1
  const crowd = ([x, y]: number[]) => list.filter(p => p.gx === x && p.gy === y).length
  const add = (kind: Kind, edge: boolean) => {
    const k = PREY[kind], side = R() * 4 | 0, u = R()
    const p: Prey = { kind, x: 0, y: 0, h: k.h, ang: R() * 6.283, hp: k.hp, mend: 0, calm: 0, fights: !!k.power && R() < (k.odds || 1), struck: false, wings: true, gold: R() < own('gold'), flash: 0, seed: R(), age: edge ? 0 : 9, gx: 0, gy: 0, wait: 0, fear: 0, tired: 0, free: 0, bleed: 0, vx: 0, vy: 0, stray: list.filter(q => q.kind === kind && q.stray).length < k.roam }
    errand(p)
    if (k.zone === 'swarm') [p.gx, p.gy] = place().swarms.reduce((a, b) => crowd(b) < crowd(a) ? b : a)
    if (edge) [p.x, p.y] = [side < 2 ? u * W : side < 3 ? -16 : W + 16, side < 1 ? -16 : side < 2 ? H + 16 : u * H]
    else [p.x, p.y, p.wait] = [p.gx, p.gy, p.stray ? 0 : k.sit * R()]
    list.push(p)
    return p
  }
  const spare = (m: Mist) => {
    const p = Object.assign(add(m.kind, true), { lure: [m.x, m.y], spare: true, stray: false }), d = [m.x, W - m.x, m.y, H - m.y], side = d.indexOf(Math.min(...d))
    if (PREY[m.kind].zone === 'swarm') return void ([p.gx, p.gy] = [m.x, m.y])
    ;[p.x, p.y] = [side === 0 ? -16 : side === 1 ? W + 16 : m.x + (R() - .5) * 60, side === 2 ? -16 : side === 3 ? H + 16 : m.y + (R() - .5) * 60]
    errand(p)
  }
  const drop = (p: Prey, t: number) => {
    list.splice(list.indexOf(p), 1)
    if (!p.ghost && (!p.spare || p.lure)) due.push({ kind: p.kind, at: t + PREY[p.kind].back * (p.spare ? MIST.slow : 1) * (.7 + R() * .6), lure: p.spare })
  }
  const bring = (kind: Kind, edge: boolean) => {
    have.add(kind)
    if (PREY[kind].stay) due.push({ kind, at: now + PREY[kind].back * .4 })
    else for (let i = 0; i < (PREY[kind].stage < where.stage ? CARRY : PREY[kind].count) + (PREY[kind].zone === 'swarm' ? own('nest') * SWARM.flies : +(PREY[kind].stage < 2) * own('flock')); i++) add(kind, edge)
  }
  const lure = (kind: Kind, x: number, y: number) => {
    mist = { kind, x, y, from: now, until: now + MIST.last, done: false }
    for (let i = 0; i < MIST.lure; i++) spare(mist)
  }
  const spray = () => {
    const all = [...new Set(list.map(p => p.kind))], e = MIST.edge + MIST.reach
    lure(all[R() * all.length | 0], e + R() * (W - 2 * e), e + R() * (H - 2 * e))
  }
  for (const kind of kinds) bring(kind, false)
  return {
    list,
    get mist() {
      return mist
    },
    join: (kind: Kind) => bring(kind, true),
    lure,
    kill: drop,
    at(x: number, y: number, keep: Prey | null) {
      let best: Prey | null = null, near = 0
      for (const p of list) {
        const k = PREY[p.kind], d = Math.hypot(p.x - x, p.y - p.h * .7 - y)
        if (d < Math.max(k.len, k.wing * 2 + k.wide) / 2 + 4 && (!best || best !== keep && (d < near || p === keep))) [best, near] = [p, d]
      }
      return best
    },
    step(dt: number, t: number, crew: { fly: { x: number; y: number }; held: Prey | null }[]) {
      now = t
      if (mist && !mist.done && t >= mist.until) {
        mist.done = true
        for (const p of list) if (p.spare) [p.lure, p.leave] = [undefined, p.x < W / 2 ? -1 : 1]
        for (let i = due.length; i--;) if (due[i].lure) due.splice(i, 1)
      }
      if (own('spray') && list.length && t >= (next < 0 ? next = t + MIST.first : next)) {
        next = t + MIST.every
        spray()
      }
      if (own('ghost') && have.size && t >= (haunted < 0 ? haunted = t + GHOST.every : haunted)) {
        haunted = t + GHOST.every
        const { kind, ghost } = haunt(have)
        Object.assign(add(kind, false), { ghost, hp: ghost.top, gold: false, stray: false })
      }
      for (let i = due.length; i--;) {
        if (t < due[i].at) continue
        const d = due.splice(i, 1)[0]
        if (!d.lure) add(d.kind, true)
        else if (mist && !mist.done) spare(mist)
      }
      for (let i = list.length; i--;) {
        const p = list[i], { x, y } = p, held = crew.some(m => m.held === p)
        p.age += dt
        p.flash -= dt
        if (p.ghost && !held && (p.ghost.left -= dt) <= 0) {
          drop(p, t)
          continue
        }
        if (held) [p.mend, p.calm] = [0, 0]
        if (held || !dt) continue
        heal(p, dt)
        const near = crew.reduce((a, m) => Math.hypot(m.fly.x - x, m.fly.y - y) < Math.hypot(a.x - x, a.y - y) ? m.fly : a, FAR)
        if (move(p, dt, t, near.x, near.y)) drop(p, t)
        else [p.vx, p.vy] = [(p.x - x) / dt, (p.y - y) / dt]
      }
    },
  }
}
