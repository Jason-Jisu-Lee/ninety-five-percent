import { save } from '../core/save/save'
import { mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { CM, FLY } from '../data/dragonfly/flight'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'
import { being, LOOKS } from './being'

const BW = 360, BH = 202, S = 3, FROM = [140, 79], SPEED = 70 * CM, TURN = 6, LOOP = 6.5, ENTER = .7, FLEE = 60, RUN = 20 * CM, BITE = 9, FALL = .9, STREAK = .35
const SPOTS = [[115, 85], [205, 120], [265, 75]], n = DF.flapFrames
const head = (ang: number) => ((Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings) + DF.headings) % DF.headings
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

type Fly = { x: number; y: number; ang: number; alive: boolean; i: number }
type Bit = { x: number; y: number; vx: number; vy: number; life: number; max: number }
type Ring = { x: number; y: number; life: number }
type Cut = { x: number; y: number; a: number; life: number; img: HTMLCanvasElement }

const g = mk(BW, BH).getContext('2d', { willReadFrequently: true }) as Ctx, main = document.querySelector('main')!, out = main.appendChild(mk(BW * S, BH * S)).getContext('2d')!, row = main.appendChild(document.createElement('nav'))
let pick = 0, last = 0, t = 0, x = 0, y = 0, ang = 0, shake = 0, flash = 0, flies: Fly[] = [], bits: Bit[] = [], rings: Ring[] = [], cuts: Cut[] = []
const tabs = LOOKS.map(([name], i) => {
  const b = row.appendChild(document.createElement('button'))
  b.textContent = `${i + 1} ${name}`
  b.onclick = () => tabs.forEach((o, j) => o.classList.toggle('on', j === (pick = i)))
  return b
})
tabs[0].click()

const sprite = (v: Fly) => wear(save.color)(head(v.ang), Math.floor(t * FLY.beat * n + v.i * 3) % n)
const half = (c: Cut, side: number) => {
  const k = c.life / FALL, nx = -Math.sin(c.a) * side, ny = Math.cos(c.a) * side
  return [c.x + nx * (2 + k * 10), c.y + ny * (2 + k * 10) + k * k * 26, k, nx, ny]
}
const reset = () => [t, x, y, ang, shake, flash, bits, rings, cuts, flies] = [0, -40, 150, -.25, 0, 0, [], [], [], SPOTS.map(([fx, fy], i) => ({ x: fx, y: fy, ang: i % 2 ? Math.PI : 0, alive: true, i }))]

function step(dt: number) {
  t += dt
  ;[shake, flash] = [Math.max(0, shake - dt), Math.max(0, flash - dt)]
  if (t >= LOOP) return void reset()
  for (const b of bits) b.life += dt, b.x += b.vx * dt, b.y += b.vy * dt, b.vx *= .93, b.vy = b.vy * .93 + 50 * dt
  for (const r of rings) r.life += dt
  for (const c of cuts) {
    c.life += dt
    if (c.life >= FALL) for (const side of [1, -1]) rings.push({ x: half(c, side)[0], y: half(c, side)[1], life: 0 })
  }
  bits = bits.filter(b => b.life < b.max)
  rings = rings.filter(r => r.life < .5)
  cuts = cuts.filter(c => c.life < FALL)
  const live = flies.filter(v => v.alive)
  for (const v of live) {
    if (t < ENTER || Math.hypot(v.x - x, v.y - y) > FLEE) continue
    v.ang = turn(v.ang + Math.max(-4 * dt, Math.min(4 * dt, turn(Math.atan2(v.y - y, v.x - x) - v.ang))))
    v.x += Math.cos(v.ang) * RUN * dt
    v.y += Math.sin(v.ang) * RUN * dt
  }
  if (t < ENTER) return
  const prey = live.reduce<Fly | null>((a, v) => !a || Math.hypot(v.x - x, v.y - y) < Math.hypot(a.x - x, a.y - y) ? v : a, null)
  const [tx, ty] = prey ? [prey.x, prey.y] : [BW + 80, y - 30]
  ang = turn(ang + Math.max(-TURN * dt, Math.min(TURN * dt, turn(Math.atan2(ty - y, tx - x) - ang))))
  x += Math.cos(ang) * SPEED * dt
  y += Math.sin(ang) * SPEED * dt
  if (!prey || Math.hypot(prey.x - x, prey.y - y) > BITE) return
  prey.alive = false
  cuts.push({ x: prey.x, y: prey.y, a: ang, life: 0, img: sprite(prey)[0] })
  for (let i = 0; i < 10; i++) {
    const a = ang + (i % 2 ? 1 : -1) * (1.2 + Math.random() * .7), s = 30 + Math.random() * 60, d = (Math.random() - .5) * 14
    bits.push({ x: prey.x + Math.cos(ang) * d, y: prey.y + Math.sin(ang) * d, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: .4 + Math.random() * .3 })
  }
  ;[shake, flash] = [.15, .1]
}

function draw() {
  g.globalAlpha = 1
  g.drawImage(place().art, FROM[0], FROM[1], BW, BH, 0, 0, BW, BH)
  for (const r of rings) {
    g.globalAlpha = (1 - r.life / .5) * .7
    g.strokeStyle = '#bfe3f2'
    g.lineWidth = 1
    g.beginPath()
    g.ellipse(r.x, r.y, 2 + r.life * 18, 1 + r.life * 9, 0, 0, Math.PI * 2)
    g.stroke()
  }
  g.globalAlpha = 1
  for (const v of flies) {
    if (!v.alive) continue
    const [fly, shade] = sprite(v), w = fly.width >> 1, bob = Math.sin(t * 2 + v.i) * 1.5
    g.drawImage(shade, Math.round(v.x + FLY.height * .45) - w, Math.round(v.y + bob + FLY.height * .7) - w)
    g.drawImage(fly, Math.round(v.x) - w, Math.round(v.y + bob) - w)
  }
  for (const c of cuts) for (const side of [1, -1]) {
    const [hx, hy, k, nx, ny] = half(c, side), w = c.img.width >> 1, far = 60, cx = Math.cos(c.a) * far, cy = Math.sin(c.a) * far
    g.save()
    g.translate(Math.round(hx), Math.round(hy))
    g.rotate(side * k * .7)
    g.scale(1 - k * .3, 1 - k * .3)
    g.beginPath()
    g.moveTo(cx, cy)
    g.lineTo(-cx, -cy)
    g.lineTo(-cx + nx * far, -cy + ny * far)
    g.lineTo(cx + nx * far, cy + ny * far)
    g.clip()
    g.globalAlpha = 1 - k ** 3
    g.drawImage(c.img, -w, -w)
    g.restore()
  }
  being(g, x, y, ang, t, LOOKS[pick])
  for (const c of cuts) {
    if (c.life >= STREAK) continue
    const k = c.life / STREAK, len = 36 * (1 - k * .3)
    g.globalAlpha = 1 - k
    g.beginPath()
    g.moveTo(c.x - Math.cos(c.a) * len, c.y - Math.sin(c.a) * len)
    g.lineTo(c.x + Math.cos(c.a) * len, c.y + Math.sin(c.a) * len)
    for (const [col, wide] of [['#ff3b30', 3], ['#ffffff', 1]] as const) {
      g.strokeStyle = col
      g.lineWidth = wide
      g.stroke()
    }
  }
  g.fillStyle = '#eaf6fa'
  for (const b of bits) {
    g.globalAlpha = 1 - b.life / b.max
    g.fillRect(Math.round(b.x), Math.round(b.y), 1, 1)
  }
  const amp = shake > 0 ? 2 : 0
  out.globalAlpha = 1
  out.fillStyle = '#000'
  out.fillRect(0, 0, BW * S, BH * S)
  out.imageSmoothingEnabled = false
  out.drawImage(g.canvas, Math.round((Math.random() - .5) * 2 * amp) * S, Math.round((Math.random() - .5) * 2 * amp) * S, BW * S, BH * S)
  out.globalAlpha = Math.min(.5, flash * 3.5)
  out.fillStyle = '#ffffff'
  out.fillRect(0, 0, BW * S, BH * S)
}

reset()
function frame(now: number) {
  step(last ? Math.min(.05, (now - last) / 1000) : 0)
  last = now
  draw()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
