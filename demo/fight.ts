import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { FOREST as C, UI } from '../data/look/palette'
import { bar, LIFE } from '../ui/parts/bar'
import { text } from '../ui/text/text'
import { INK } from '../world/creatures/strokes'
import { wear } from '../world/dragonfly/sprite/sheet'
import { marsh } from '../world/place/marsh'
import { KINDS, type Kind } from './kinds'
import { bug, canvas, type Pose } from './paint'

const HP = 7, FW = 100, FH = 60, ZW = 60, ZH = 52, FX = 30, FY = 46, UP = 15, DUR = .5, AT = .3, HIT = .42, LOOP = 8, RISE = 1.4, FIRST = 3, SIT: Pose = [[.3, false]]
const art = marsh(47).art, main = document.querySelector('main')!
const ease = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }
const ramp = (u: number, a: number, b: number, c: number, d: number) => u < a || u > d ? 0 : u < b ? ease((u - a) / (b - a)) : u < c ? 1 : 1 - ease((u - c) / (d - c))
const lunge = (u: number, back: number, into: number) => u < .3 ? back * ease(u / .3) : u < HIT ? back - (back + into) * ease((u - .3) / (HIT - .3)) : u < .6 ? -into : -into * (1 - ease((u - .6) / .4))
const snap = (u: number) => u < HIT ? -ramp(u, 0, .28, .34, HIT + .02) : ramp(u, HIT - .06, HIT, .62, .85)

function strike(k: Kind, u: number) {
  const rest = { tuck: 1, d: 0, w: 0, lift: 0, horn: 0, under: false }
  if (u >= 1) return rest
  if (k.attack === 'sting') return { ...rest, tuck: 1 - (1 + k.curl) * ramp(u, 0, .3, .62, 1), d: lunge(u, 1, 2) }
  if (k.attack === 'clamp') return { ...rest, d: lunge(u, 1.5, 3), w: snap(u) }
  if (k.attack === 'slash') return { ...rest, d: lunge(u, 1, 2.5), w: snap(u) }
  if (k.attack === 'lift') return { ...rest, d: lunge(u, 0, 3), w: ramp(u, .05, .3, .62, .9), horn: u < HIT ? -3 * ease(u / .3) : -3 + 10 * ramp(u, HIT, HIT + .08, .62, .95), lift: 1.5 * ramp(u, HIT, HIT + .1, .6, .95), under: u < HIT }
  return { ...rest, d: lunge(u, 1.5, 2), w: ramp(u, .3, HIT, .6, .8) }
}

function fight(g: CanvasRenderingContext2D, k: Kind, i: number, t: number, low: boolean) {
  const n = DF.flapFrames, T = t % LOOP, sat = low && T < 1, rise = low ? ease((T - 1) / RISE) : 1, swoop = low ? ease(T / .9) : 1
  const b = low ? sat ? 9 : (T - 1) % 1 : t % 1, sc = low ? T - FIRST : t - AT, u = sc < 0 ? 9 : sc % 1 / DUR, at = sc - HIT * DUR, count = at < 0 ? 0 : Math.floor(at) + 1, s = at < 0 ? 9 : at % 1
  const p = strike(k, u), H = low ? sat ? UP - 10 * swoop : 5 + 10 * rise : UP, base = UP * rise * +!sat, ph = base + p.lift, health = HP - count % HP
  const fx = FX - 18 * (1 - swoop), rx = FX + DF.mouth * DF.scale, cx = rx + k.front + p.d, pose = sat ? SIT : k.flap(t, i)
  const [spr, sh] = wear('azure')(DF.headings / 4, Math.floor(t * FLY.beat * n) % n, b < .45 ? 2 : b < 1 ? 1 : 0), half = spr.width >> 1
  const left = .15 - s, x = Math.round(fx) + (left > 0 ? (left * 40 & 1 || -1) : 0), y = Math.round(FY - H * .7), py = Math.round(FY - base * .7)
  const look = { white: b < .1, k: p.w, g: sat ? Math.sin(T * 10) : 0, side: k.attack === 'slash' ? Math.floor(Math.max(0, sc)) & 1 ? 1 : -1 : 0, tuck: [k.waist, p.tuck] as [number, number], raise: [5.4, p.horn] as [number, number] }
  low ? g.drawImage(art, 130, 84, FW, FH, 0, 0, FW, FH) : g.drawImage(art, 326, 100, FW, FH, 0, 0, FW, FH)
  if (ph > 0) bug(g, k.make, cx, FY, ph, Math.PI, pose, t, { ...look, white: false, shadow: true })
  g.drawImage(sh, Math.round(fx + H * .45) - half, FY - half)
  if (p.under) bug(g, k.make, cx, FY, ph, Math.PI, pose, t, look)
  g.drawImage(spr, x - half, y - half)
  if (!p.under) bug(g, k.make, cx, FY, ph, Math.PI, pose, t, look)
  if (k.curl && p.tuck < -.7) for (let j = 1; j <= 2; j++) {
    g.fillStyle = j === 2 ? C.white : INK
    g.fillRect(Math.round(cx - (k.waist + (-k.rear - k.waist) * p.tuck + j)), Math.round(FY - ph * .7), 1, 1)
  }
  bar(g, Math.round(cx), py - 9, 1 - Math.floor(low ? Math.max(0, T - 1) : t) % 8 / 8, LIFE, UI.foe)
  if (health < HP) bar(g, x, y - 26, health / HP, LIFE, UI.ally)
  bar(g, x, y - 23, .8, 18, UI.vigor)
  if (b < .7) text(g, '1', Math.round(cx), Math.round(py - 10 - b * 22), UI.text, 'c', UI.panel)
  if (s < .7) text(g, '-1', Math.round(fx), Math.round(y - 16 - s * 22), C.pink, 'c', UI.panel)
}

function row(title: string, about: string, list: Kind[], low: boolean) {
  main.insertAdjacentHTML('beforeend', `<section><h2>${title}</h2><p>${about}</p></section>`)
  const grid = main.appendChild(document.createElement('div'))
  grid.className = 'grid'
  return list.map(k => {
    const sec = grid.appendChild(document.createElement('section'))
    sec.innerHTML = `<h2>${k.name}</h2><p>${k.about}</p>`
    return { k, i: KINDS.indexOf(k), low, g: canvas(sec, FW, FH, 3), z: canvas(sec, ZW, ZH, 5) }
  })
}

const cards = [
  ...row('Caught on the ground', `Stage 2 ground prey only. The dragonfly dives and bites. The prey must take off before it can fight back, so the dragonfly gets ${FIRST - 1} free bites. The loop restarts every ${LOOP} seconds.`, KINDS.filter(k => k.ground), true),
  ...row('In the air', 'The dragonfly holds the prey in flight, as it does now.', KINDS, false),
]
const still = new URLSearchParams(location.search).get('t')

function frame(ms: number) {
  const t = still ? +still : ms / 1000
  for (const c of cards) {
    fight(c.g, c.k, c.i, t, c.low)
    c.z.drawImage(c.g.canvas, FX - 18, 4, ZW, ZH, 0, 0, ZW, ZH)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
