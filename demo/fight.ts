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

const HP = 7, FW = 100, FH = 60, ZW = 60, ZH = 52, FX = 30, FY = 46, DUR = .5, AT = .3, HIT = .42, SIT: Pose = [[.3, false]]
const art = marsh(47).art, main = document.querySelector('main')!
const ease = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }
const ramp = (u: number, a: number, b: number, c: number, d: number) => u < a || u > d ? 0 : u < b ? ease((u - a) / (b - a)) : u < c ? 1 : 1 - ease((u - c) / (d - c))
const lunge = (u: number, back: number, into: number) => u < .3 ? back * ease(u / .3) : u < HIT ? back - (back + into) * ease((u - .3) / (HIT - .3)) : u < .6 ? -into : -into * (1 - ease((u - .6) / .4))

function strike(k: Kind, u: number) {
  const rest = { tuck: 1, d: 0, w: 0, lift: 0, under: false }
  if (u >= 1) return rest
  if (k.attack === 'sting') return { ...rest, tuck: 1 - (1 + k.curl) * ramp(u, 0, .3, .62, 1), d: lunge(u, 1, 2) }
  if (k.attack === 'clamp') return { ...rest, d: lunge(u, 1.5, 3), w: u < HIT ? -ramp(u, 0, .28, .34, HIT + .02) : ramp(u, HIT - .06, HIT, .62, .85) }
  if (k.attack === 'lift') return { ...rest, d: lunge(u, 0, 4), w: ramp(u, .1, .3, .62, .9), lift: u < HIT ? -2 * ramp(u, 0, .3, HIT, HIT) : 5 * ramp(u, HIT - .02, HIT + .1, .6, .95), under: u < HIT }
  return { ...rest, d: lunge(u, 1.5, 2), w: ramp(u, .3, HIT, .6, .8) }
}

function fight(g: CanvasRenderingContext2D, k: Kind, i: number, t: number, low: boolean) {
  const n = DF.flapFrames, H = low ? 5 : 15, base = low ? 0 : H, u = ((t - AT) % 1 + 1) % 1 / DUR, p = strike(k, u), at = t - AT - HIT * DUR
  const count = Math.floor(at) + 1, s = (at % 1 + 1) % 1, health = HP - count % HP, ph = Math.max(0, base + p.lift)
  const rx = FX + DF.mouth * DF.scale, ang = Math.PI, cx = rx + k.front + p.d, pose = low ? SIT : k.flap(t, i), tuck: [number, number] = [k.waist, p.tuck]
  const [spr, sh] = wear('azure')(DF.headings / 4, Math.floor(t * FLY.beat * n) % n, t % 1 < .45 ? 2 : 1), half = spr.width >> 1
  const left = .15 - s, x = FX + (count > 0 && left > 0 ? (left * 40 & 1 || -1) : 0), y = Math.round(FY - H * .7), look = { white: t % 1 < .1, k: p.w, tuck, g: low && u < 1 ? Math.sin(u * 9) * .6 : 0 }
  low ? g.drawImage(art, 130, 84, FW, FH, 0, 0, FW, FH) : g.drawImage(art, 330, 124, FW, FH, 0, 0, FW, FH)
  if (ph > 0) bug(g, k.make, cx, FY, ph, ang, pose, t, { ...look, white: false, shadow: true })
  g.drawImage(sh, Math.round(FX + H * .45) - half, FY - half)
  if (p.under) bug(g, k.make, cx, FY, ph, ang, pose, t, look)
  g.drawImage(spr, x - half, y - half)
  if (!p.under) bug(g, k.make, cx, FY, ph, ang, pose, t, look)
  if (k.curl && p.tuck < -.7) for (let j = 1; j <= 2; j++) {
    g.fillStyle = j === 2 ? C.white : INK
    g.fillRect(Math.round(cx - (k.waist + (-k.rear - k.waist) * p.tuck + j)), Math.round(FY - ph * .7), 1, 1)
  }
  bar(g, Math.round(cx), Math.round(FY - base * .7) - 9, 1 - Math.floor(t) % 6 / 6, LIFE, UI.foe)
  if (health < HP) bar(g, x, y - 26, health / HP, LIFE, UI.ally)
  bar(g, x, y - 23, .8, 18, UI.vigor)
  if (t % 1 < .7) text(g, '1', Math.round(cx), Math.round(FY - base * .7 - 10 - t % 1 * 22), UI.text, 'c', UI.panel)
  if (s < .7 && count > 0) text(g, '-1', FX, Math.round(y - 16 - s * 22), C.pink, 'c', UI.panel)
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
  ...row('In the air', 'The dragonfly holds the prey in flight, as it does now.', KINDS, false),
  ...row('On the ground', 'For prey that live on the ground. The dragonfly drops low and fights the prey where it stands, instead of lifting it.', KINDS.filter(k => k.ground), true),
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
