import { save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { PREY } from '../data/enemies/enemies'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { text } from '../ui/text/text'
import { drawPrey } from '../world/creatures/draw'
import type { Prey } from '../world/creatures/prey'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'

type Num = (g: Ctx, s: number, x: number, y: number) => void

const GW = 132, GH = 84, ZOOM = 4, LOOP = 1.9, HIT = .5, GAP = .15, LIFE = .7, RISE = 22, SAY = '2.5'
const up = (g: Ctx, s: number, x: number, y: number, col = UI.gold, alpha = 1) => {
  if (s < 0 || s >= LIFE) return
  g.globalAlpha = alpha
  text(g, SAY, Math.round(x), Math.round(y - s * RISE), col, 'c', UI.panel)
  g.globalAlpha = 1
}
const ease = (u: number) => Math.max(0, Math.min(1, u)) ** .5

const STYLES: [name: string, note: string, draw: Num][] = [
  ['Now', 'the second number comes out beside the first', (g, s, x, y) => {
    up(g, s, x, y)
    up(g, s - GAP, x + 22, y)
  }],
  ['1 Same spot', 'the second follows right behind the first, heavily overlapped', (g, s, x, y) => {
    up(g, s, x, y)
    up(g, s - GAP, x, y)
  }],
  ['2 Pushed up', 'the second comes out in the same spot and pushes the first up, slight overlap', (g, s, x, y) => {
    up(g, s, x, y - 5 * ease((s - GAP) / .1))
    up(g, s - GAP, x, y)
  }],
  ['3 Step aside', 'the second comes out a few pixels to the side and lower, on top of the first', (g, s, x, y) => {
    up(g, s, x, y)
    up(g, s - GAP, x + 6, y + 3)
  }],
  ['4 Flash', 'same spot; the second flashes white as it lands and the first dims', (g, s, x, y) => {
    up(g, s, x, y - 5 * ease((s - GAP) / .1), UI.gold, s > GAP ? .6 : 1)
    up(g, s - GAP, x, y, s - GAP < .07 ? '#fff' : UI.gold)
  }],
]

const kind = 'moth', k = PREY[kind], mouth = DF.mouth * DF.scale + k.len / 2, FX = 52, MID = 54, shots: [Ctx, HTMLCanvasElement, Ctx, Num][] = []
for (const [name, note, draw] of STYLES) {
  const fig = document.createElement('figure'), cap = document.createElement('figcaption'), art = mk(GW, GH), show = mk(GW * ZOOM, GH * ZOOM), s = ctx(show)
  cap.innerHTML = `${name}<span>${note}</span>`
  s.imageSmoothingEnabled = false
  fig.append(cap, show)
  document.querySelector('main')!.append(fig)
  shots.push([ctx(art), art, s, draw])
}

function frame() {
  const t = performance.now() / 1000 % LOOP, n = DF.flapFrames, bit = t >= HIT
  const foe = { kind, x: FX + mouth, y: MID + FLY.height * .7, h: FLY.height, ang: 0, hp: k.hp, wings: true, flash: bit && (t < HIT + .1 || t >= HIT + GAP && t < HIT + GAP + .1) ? 1 : 0, seed: .3 } as Prey
  const [fly, shade] = wear(save.color)(DF.headings / 4, Math.floor(t * FLY.beat * n * 1.3) % n, 1 + +(t * 3 % 1 > .5)), half = fly.width >> 1
  for (const [g, art, s, draw] of shots) {
    g.drawImage(place().art, W / 2 - GW / 2, H / 2 - GH / 2, GW, GH, 0, 0, GW, GH)
    drawPrey(g, foe, t, true)
    g.drawImage(shade, Math.round(FX + FLY.height * .45) - half, Math.round(MID + FLY.height * .7) - half)
    drawPrey(g, foe, t)
    g.drawImage(fly, FX - half, MID - half)
    draw(g, t - HIT, FX + mouth, MID - 12)
    s.drawImage(art, 0, 0, GW * ZOOM, GH * ZOOM)
  }
  requestAnimationFrame(frame)
}
frame()
