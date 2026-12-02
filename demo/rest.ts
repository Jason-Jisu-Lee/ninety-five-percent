import { clamp } from '../core/math/clamp'
import { save } from '../core/save/save'
import { ctx, mk } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'
import { stems } from '../world/place/stems'

const BW = 200, BH = 150, S = 3, SPEED = FLY.top * FLY.rest, STAY = 2.5, GONE = 2.6, PAUSE = .6, OLD = 99
const reed = place().perches.reduce((a, b) => b.h > a.h ? b : a), X0 = Math.round(clamp(reed.x - BW / 2, 0, 640 - BW)), Y0 = Math.round(clamp(reed.y - BH + 30, 0, 360 - BH))
const FROM = [reed.x + 140, reed.y + 8], AWAY = [reed.x + 150, reed.y - 100], IN = Math.hypot(reed.x - FROM[0], reed.y - FROM[1]) / SPEED, LOOP = IN + STAY + GONE + PAUSE
const head = (ang: number) => ((Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings) + DF.headings) % DF.headings
const reeds = stems(place())

const FIGS: [name: string, about: string, now: boolean][] = [
  ['Before', 'The height jumps the moment it sets off to rest, and drops the moment it leaves. Shadow and dragonfly are painted over the reeds.', false],
  ['Now (in the game)', 'It glides straight up to the head as it closes in, and sinks slowly after leaving. Reeds in front show over it at half strength; its shadow falls under them.', true],
]
const main = document.querySelector('main')!
const figs = FIGS.map(([name, about, now], i) => {
  const part = main.appendChild(document.createElement('section')), title = part.appendChild(document.createElement('h2')), no = title.appendChild(document.createElement('b'))
  no.textContent = String(i + 1)
  title.append(name)
  part.appendChild(document.createElement('p')).textContent = about
  return { now, g: ctx(mk(BW, BH)), out: ctx(part.appendChild(mk(BW * S, BH * S))), base: FLY.height, h: FLY.height, t: -1 }
})

let last = 0
function frame(ms: number) {
  const dt = last ? Math.min(.05, (ms - last) / 1000) : 0, t = ms / 1000 % LOOP, n = DF.flapFrames
  last = ms
  const coming = t < IN, sitting = !coming && t < IN + STAY, k = coming ? t / IN : clamp((t - IN - STAY) / GONE), [ax, ay] = coming ? FROM : [reed.x, reed.y], [bx, by] = coming ? [reed.x, reed.y] : AWAY
  const x = sitting ? reed.x : ax + (bx - ax) * k, y = sitting ? reed.y : ay + (by - ay) * k, ang = Math.atan2(by - ay, bx - ax)
  for (const f of figs) {
    if (f.t > t) [f.base, f.h] = [FLY.height, FLY.height]
    f.t = t
    const target = coming || sitting ? reed.h : FLY.height, left = Math.hypot(reed.x - x, reed.y - y), full = Math.hypot(reed.x - FROM[0], reed.y - FROM[1])
    if (sitting) f.base = reed.h
    else if (f.now && coming) f.base = FLY.height + (reed.h - FLY.height) * clamp(1 - left / full)
    else f.base += clamp((target - f.base) * Math.min(1, dt * 3), -(f.now ? FLY.climb : OLD) * dt, (f.now ? FLY.climb : OLD) * dt)
    f.h += (f.base + (sitting ? 0 : Math.sin(ms / 1000 * 2.1) * FLY.bob) - f.h) * Math.min(1, dt * 10)
    const [fly, shade] = wear(save.color)(head(ang), sitting ? n : Math.floor(ms / 1000 * FLY.beat * n) % n), half = fly.width >> 1, sx = Math.round(x) - X0, sy = Math.round(y - f.h * .7) - Y0
    const { g, out } = f
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.drawImage(place().art, X0, Y0, BW, BH, 0, 0, BW, BH)
    g.drawImage(shade, Math.round(x + f.h * .45) - X0 - half, Math.round(y) - Y0 - half)
    g.setTransform(1, 0, 0, 1, -X0, -Y0)
    if (f.now) reeds.under(g)
    g.drawImage(fly, sx + X0 - half, sy + Y0 - half)
    if (f.now) reeds.over(g, sx + X0, sy + Y0, y)
    out.imageSmoothingEnabled = false
    out.drawImage(g.canvas, 0, 0, BW * S, BH * S)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
