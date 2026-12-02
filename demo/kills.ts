import { save } from '../core/save/save'
import { mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { CM, FLY } from '../data/dragonfly/flight'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'
import { being, LOOKS } from './being'

const BW = 360, BH = 202, S = 2, FROM = [140, 79], SPEED = 70 * CM, TURN = 6, LOOP = 6.5, ENTER = .7, FLEE = 60, RUN = 20 * CM, BITE = 9, MOUTH = 22
const SPOTS = [[115, 85], [205, 120], [265, 75]], look = LOOKS[0][2], n = DF.flapFrames
const head = (ang: number) => ((Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings) + DF.headings) % DF.headings
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

type Fly = { x: number; y: number; ang: number; alive: boolean; i: number }
type Bit = { x: number; y: number; vx: number; vy: number; life: number; max: number; col: string; fall: number; size: number }
type Ring = { x: number; y: number; r: number; life: number; max: number; col: string; wide: number }
type Cut = { x: number; y: number; a: number; life: number; max: number; img?: HTMLCanvasElement; side?: number }
type Fig = { g: Ctx; out: Ctx; kill: Kill; t: number; x: number; y: number; ang: number; hold: number; flies: Fly[]; victim: Fly | null; bits: Bit[]; rings: Ring[]; cuts: Cut[]; shake: number; amp: number; flash: number; gray: number; dark: number; glare: number }
type Kill = { name: string; about: string; hold: number; hit: (f: Fig, v: Fly) => void; after?: (f: Fig, v: Fly) => void }

const sprite = (v: Fly, t: number) => wear(save.color)(head(v.ang), Math.floor(t * FLY.beat * n + v.i * 3) % n)
const seen = new Map<HTMLCanvasElement, [number, number, string][]>()
function dots(c: HTMLCanvasElement) {
  if (!seen.has(c)) {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data, list: [number, number, string][] = []
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) list.push([i / 4 % c.width - (c.width >> 1), (i / 4 / c.width | 0) - (c.width >> 1), `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`])
    seen.set(c, list)
  }
  return seen.get(c)!
}
const ring = (f: Fig, x: number, y: number, r: number, max: number, col: string, wide = 1) => f.rings.push({ x, y, r, life: 0, max, col, wide })
function burst(f: Fig, v: Fly, white: boolean, speed: number, every: number, size: number) {
  dots(sprite(v, f.t)[0]).forEach(([dx, dy, col], i) => {
    if (i % every) return
    const a = Math.atan2(dy, dx) + (Math.random() - .5) * 1.2, s = speed * (.4 + Math.random() * .8)
    f.bits.push({ x: v.x + dx, y: v.y + dy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: .6 + Math.random() * .4, col: white ? '#f4f1ea' : i % 5 ? col : '#ffffff', fall: white ? 70 : 20, size: i % 3 ? size : 1 })
  })
}

const KILLS: Kill[] = [
  {
    name: 'Burst', about: 'A short freeze on contact, a white flash and a shake. The dragonfly bursts into pieces with a ring of air.', hold: .12,
    hit: f => Object.assign(f, { flash: .2, shake: .3, amp: 4 }),
    after: (f, v) => (burst(f, v, false, 120, 2, 2), ring(f, v.x, v.y, 30, .32, '#ffffff', 2)),
  },
  {
    name: 'Slash', about: 'It cuts straight through without slowing. A bright slash hangs in the air and the dragonfly falls in two halves.', hold: .06,
    hit: (f, v) => {
      const img = sprite(v, f.t)[0]
      f.cuts.push({ x: v.x, y: v.y, a: f.ang, life: 0, max: .35 }, { x: v.x, y: v.y, a: f.ang, life: 0, max: .7, img, side: 1 }, { x: v.x, y: v.y, a: f.ang, life: 0, max: .7, img, side: -1 })
      Object.assign(f, { shake: .15, amp: 2, flash: .1 })
    },
  },
  {
    name: 'Devour', about: 'It stops and swallows the dragonfly whole. Its eyes flare, a dark ring pulses out and the pond dims for a moment.', hold: .25,
    hit: f => Object.assign(f, { shake: .25, amp: 2 }),
    after: (f, v) => (ring(f, v.x, v.y, 34, .4, '#000000', 3), Object.assign(f, { glare: .5, dark: .5 })),
  },
  {
    name: 'Shatter', about: 'Time stops and the colors drain. The dragonfly turns white and shatters into pixels, with a red ring.', hold: .3,
    hit: f => Object.assign(f, { gray: .3 }),
    after: (f, v) => (burst(f, v, true, 130, 1, 2), ring(f, v.x, v.y, 26, .35, '#ff3b30', 2), Object.assign(f, { flash: .15, shake: .2, amp: 3 })),
  },
]

const reset = (f: Fig) => Object.assign(f, { t: 0, x: -40, y: 150, ang: -.25, hold: 0, victim: null, bits: [], rings: [], cuts: [], shake: 0, flash: 0, gray: 0, dark: 0, glare: 0, flies: SPOTS.map(([x, y], i) => ({ x, y, ang: i % 2 ? Math.PI : 0, alive: true, i })) })

function step(f: Fig, dt: number) {
  f.t += dt
  for (const k of ['shake', 'flash', 'gray', 'dark', 'glare'] as const) f[k] = Math.max(0, f[k] - dt)
  if (f.t >= LOOP) return void reset(f)
  if (f.hold > 0) {
    f.hold -= dt
    if (f.hold <= 0 && f.victim) f.kill.after?.(f, f.victim), f.victim = null
    if (f.kill.name !== 'Slash') return
  }
  for (const b of f.bits) b.life += dt, b.x += b.vx * dt, b.y += b.vy * dt, b.vx *= .94, b.vy = b.vy * .94 + b.fall * dt
  for (const r of f.rings) r.life += dt
  for (const c of f.cuts) c.life += dt
  f.bits = f.bits.filter(b => b.life < b.max)
  f.rings = f.rings.filter(r => r.life < r.max)
  f.cuts = f.cuts.filter(c => c.life < c.max)
  const live = f.flies.filter(v => v.alive)
  for (const v of live) {
    const d = Math.hypot(v.x - f.x, v.y - f.y)
    if (f.t > ENTER && d < FLEE) {
      v.ang = turn(v.ang + Math.max(-4 * dt, Math.min(4 * dt, turn(Math.atan2(v.y - f.y, v.x - f.x) - v.ang))))
      v.x += Math.cos(v.ang) * RUN * dt
      v.y += Math.sin(v.ang) * RUN * dt
    }
  }
  if (f.t < ENTER) return
  const prey = live.reduce<Fly | null>((a, v) => !a || Math.hypot(v.x - f.x, v.y - f.y) < Math.hypot(a.x - f.x, a.y - f.y) ? v : a, null)
  const [tx, ty] = prey ? [prey.x, prey.y] : [BW + 80, f.y - 30]
  f.ang = turn(f.ang + Math.max(-TURN * dt, Math.min(TURN * dt, turn(Math.atan2(ty - f.y, tx - f.x) - f.ang))))
  f.x += Math.cos(f.ang) * SPEED * dt
  f.y += Math.sin(f.ang) * SPEED * dt
  if (prey && Math.hypot(prey.x - f.x, prey.y - f.y) < BITE) {
    prey.alive = false
    f.victim = prey
    f.hold = f.kill.hold
    f.kill.hit(f, prey)
    if (f.kill.name === 'Slash') f.victim = null
  }
}

function draw(f: Fig) {
  const { g, out } = f, u = f.victim ? 1 - f.hold / f.kill.hold : 0
  g.drawImage(place().art, FROM[0], FROM[1], BW, BH, 0, 0, BW, BH)
  for (const v of [...f.flies.filter(v => v.alive), ...f.victim ? [f.victim] : []]) {
    const [fly, shade] = sprite(v, f.t), half = fly.width >> 1, bob = v.alive ? Math.sin(f.t * 2 + v.i) * 1.5 : 0
    g.globalAlpha = 1
    if (f.victim === v && f.kill.name === 'Devour') {
      const [mx, my] = [f.x + Math.cos(f.ang) * MOUTH, f.y + Math.sin(f.ang) * MOUTH], k = 1 - u
      g.save()
      g.translate(v.x + (mx - v.x) * u, v.y + (my - v.y) * u)
      g.rotate(u * 5)
      g.scale(k, k)
      g.drawImage(fly, -half, -half)
      g.restore()
      continue
    }
    g.drawImage(shade, Math.round(v.x + FLY.height * .45) - half, Math.round(v.y + bob + FLY.height * .7) - half)
    if (f.victim === v && f.kill.name === 'Shatter') {
      g.fillStyle = '#f4f1ea'
      for (const [dx, dy] of dots(fly)) g.fillRect(Math.round(v.x) + dx, Math.round(v.y) + dy, 1, 1)
    } else g.drawImage(fly, Math.round(v.x) - half, Math.round(v.y + bob) - half)
  }
  for (const c of f.cuts) {
    if (!c.img) continue
    const k = c.life / c.max, nx = -Math.sin(c.a) * c.side!, ny = Math.cos(c.a) * c.side!, sep = 2 + k * 9, half = c.img.width >> 1
    g.save()
    g.beginPath()
    g.moveTo(c.x + Math.cos(c.a) * 40, c.y + Math.sin(c.a) * 40)
    g.lineTo(c.x - Math.cos(c.a) * 40, c.y - Math.sin(c.a) * 40)
    g.lineTo(c.x - Math.cos(c.a) * 40 + nx * 40, c.y - Math.sin(c.a) * 40 + ny * 40)
    g.lineTo(c.x + Math.cos(c.a) * 40 + nx * 40, c.y + Math.sin(c.a) * 40 + ny * 40)
    g.clip()
    g.globalAlpha = 1 - k
    g.drawImage(c.img, Math.round(c.x + nx * sep) - half, Math.round(c.y + ny * sep + k * k * 30) - half)
    g.restore()
  }
  being(g, f.x, f.y, f.ang, f.t, look, f.glare * 2)
  for (const c of f.cuts) {
    if (c.img) continue
    const k = c.life / c.max, len = 34 * (1 - k * .3)
    g.globalAlpha = 1 - k
    g.strokeStyle = '#ff3b30'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(c.x - Math.cos(c.a) * len, c.y - Math.sin(c.a) * len)
    g.lineTo(c.x + Math.cos(c.a) * len, c.y + Math.sin(c.a) * len)
    g.stroke()
    g.strokeStyle = '#ffffff'
    g.lineWidth = 1
    g.stroke()
  }
  for (const b of f.bits) {
    g.globalAlpha = 1 - b.life / b.max
    g.fillStyle = b.col
    g.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size)
  }
  for (const r of f.rings) {
    const k = r.life / r.max
    g.globalAlpha = (1 - k) * .8
    g.strokeStyle = r.col
    g.lineWidth = r.wide
    g.beginPath()
    g.arc(r.x, r.y, 2 + r.r * (1 - (1 - k) ** 2), 0, Math.PI * 2)
    g.stroke()
  }
  g.globalAlpha = 1
  const amp = f.shake > 0 ? f.amp * Math.min(1, f.shake / .2) : 0, sx = Math.round((Math.random() - .5) * 2 * amp), sy = Math.round((Math.random() - .5) * 2 * amp)
  out.fillStyle = '#000'
  out.fillRect(0, 0, BW * S, BH * S)
  out.imageSmoothingEnabled = false
  out.filter = f.gray > 0 ? 'grayscale(1)' : 'none'
  out.drawImage(g.canvas, sx * S, sy * S, BW * S, BH * S)
  out.filter = 'none'
  if (f.flash > 0) {
    out.globalAlpha = Math.min(.65, f.flash * 3.5)
    out.fillStyle = '#ffffff'
    out.fillRect(0, 0, BW * S, BH * S)
  }
  if (f.dark > 0) {
    const fog = out.createRadialGradient(BW, BH, 60, BW, BH, BW * 1.2)
    fog.addColorStop(0, 'rgba(0,0,0,0)')
    fog.addColorStop(1, '#000')
    out.globalAlpha = Math.min(.8, f.dark * 1.8)
    out.fillStyle = fog
    out.fillRect(0, 0, BW * S, BH * S)
  }
  out.globalAlpha = 1
}

const main = document.querySelector('main')!
const figures = KILLS.map((kill, i) => {
  const part = main.appendChild(document.createElement('section')), title = part.appendChild(document.createElement('h2')), no = title.appendChild(document.createElement('b')), out = part.appendChild(mk(BW * S, BH * S)).getContext('2d')!
  no.textContent = String(i + 1)
  title.append(kill.name)
  part.appendChild(document.createElement('p')).textContent = kill.about
  return reset({ g: mk(BW, BH).getContext('2d', { willReadFrequently: true }) as Ctx, out, kill } as Fig) as Fig
})

let last = 0
function frame(now: number) {
  const dt = last ? Math.min(.05, (now - last) / 1000) : 0
  last = now
  for (const f of figures) {
    step(f, dt)
    draw(f)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
