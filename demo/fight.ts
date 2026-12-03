import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { FOREST as C, UI } from '../data/look/palette'
import { bar, LIFE } from '../ui/parts/bar'
import { text } from '../ui/text/text'
import { INK } from '../world/creatures/strokes'
import { wear } from '../world/dragonfly/sprite/sheet'
import { marsh } from '../world/place/marsh'
import { KINDS, type Kind } from './kinds'
import { bug, canvas } from './paint'

const HP = 7, FW = 100, FH = 60, ZW = 60, ZH = 52, FX = 30, FY = 46, H = 15, DUR = .45, AT = .3
const art = marsh(5).art, main = document.querySelector('main')!
const ease = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }
const ramp = (u: number, a: number, b: number, c: number, d: number) => u < a || u > d ? 0 : u < b ? (u - a) / (b - a) : u < c ? 1 : 1 - (u - c) / (d - c)

function strike(k: Kind, u: number) {
  if (u >= 1) return { bend: 0, d: 0, w: 0, hit: 0 }
  if (k.attack === 'sting') return { bend: u < .3 ? 1.2 * ease(u / .3) : u < .45 ? 1.2 + 1.5 * ease((u - .3) / .15) : u < .6 ? 2.7 : 2.7 * (1 - ease((u - .6) / .4)), d: u < .45 ? 0 : -1 * ramp(u, .45, .5, .6, .8), w: 0, hit: .45 }
  return { bend: 0, d: u < .3 ? 1.5 * ease(u / .3) : u < .4 ? 1.5 - 3.5 * ease((u - .3) / .1) : u < .55 ? -2 : -2 * (1 - ease((u - .55) / .45)), w: k.weapon ? ramp(u, .3, .4, .6, .78) : 0, hit: .4 }
}

function fight(g: CanvasRenderingContext2D, k: Kind, i: number, t: number) {
  const n = DF.flapFrames, u = ((t - AT) % 1 + 1) % 1 / DUR, side = Math.floor(t - AT) & 1 ? 1 : -1, p = strike(k, u), at = t - AT - (k.attack === 'sting' ? .45 : .4) * DUR
  const count = Math.floor(at) + 1, s = (at % 1 + 1) % 1, health = HP - count % HP
  const rx = FX + DF.mouth * DF.scale, ang = Math.PI, cx = rx + k.front + p.d, cy = FY, bend: [number, number] = [k.waist, side * p.bend]
  const [spr, sh] = wear('azure')(DF.headings / 4, Math.floor(t * FLY.beat * n) % n, t % 1 < .45 ? 2 : 1), half = spr.width >> 1
  const left = .15 - s, x = FX + (count > 0 && left > 0 ? (left * 40 & 1 || -1) : 0), y = Math.round(FY - H * .7)
  g.drawImage(art, 330, 124, FW, FH, 0, 0, FW, FH)
  bug(g, k.make, cx, cy, H, ang, k.flap(t, i), t, { shadow: true, k: p.w, bend })
  g.drawImage(sh, Math.round(FX + H * .45) - half, FY - half)
  g.drawImage(spr, x - half, y - half)
  bug(g, k.make, cx, cy, H, ang, k.flap(t, i), t, { white: t % 1 < .1, k: p.w, bend })
  if (k.rear && p.bend > 2) {
    const bc = Math.cos(bend[1]), bs = Math.sin(bend[1])
    for (let j = 1; j <= 2; j++) {
      const a = -k.rear - j, la = k.waist + (a - k.waist) * bc, lw = (a - k.waist) * bs
      g.fillStyle = j === 2 ? C.white : INK
      g.fillRect(Math.round(cx + Math.cos(ang) * la - Math.sin(ang) * lw), Math.round(cy + Math.sin(ang) * la + Math.cos(ang) * lw - H * .7), 1, 1)
    }
  }
  bar(g, Math.round(cx), y - 9, 1 - Math.floor(t) % 6 / 6, LIFE, UI.foe)
  if (health < HP) bar(g, x, y - 26, health / HP, LIFE, UI.ally)
  bar(g, x, y - 23, .8, 18, UI.vigor)
  if (t % 1 < .7) text(g, '1', Math.round(cx), Math.round(y - 10 - t % 1 * 22), UI.text, 'c', UI.panel)
  if (s < .7 && count > 0) text(g, '-1', FX, Math.round(y - 16 - s * 22), C.pink, 'c', UI.panel)
}

const grid = main.appendChild(document.createElement('div'))
grid.className = 'grid'
const cards = KINDS.map(k => {
  const sec = grid.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${k.name}</h2><p>${k.about}</p>`
  return [canvas(sec, FW, FH, 3), canvas(sec, ZW, ZH, 5)]
})
const still = new URLSearchParams(location.search).get('t')

function frame(ms: number) {
  const t = still ? +still : ms / 1000
  cards.forEach(([g, z], i) => {
    fight(g, KINDS[i], i, t)
    z.drawImage(g.canvas, FX - 18, 0, ZW, ZH, 0, 0, ZW, ZH)
  })
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
