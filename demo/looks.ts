import { save } from '../core/save/save'
import { mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'
import { being, LOOKS } from './being'

const BW = 320, BH = 180, S = 2, FROM = [160, 90], FLIES = [[70, 125, 0], [255, 48, Math.PI]]
const head = (ang: number) => ((Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings) + DF.headings) % DF.headings

const main = document.querySelector('main')!
const figures = LOOKS.map(([name, about, draw], i) => {
  const part = main.appendChild(document.createElement('section')), title = part.appendChild(document.createElement('h2')), no = title.appendChild(document.createElement('b')), out = part.appendChild(mk(BW * S, BH * S)).getContext('2d')!
  no.textContent = String(i + 1)
  title.append(name)
  part.appendChild(document.createElement('p')).textContent = about
  return { draw, g: mk(BW, BH).getContext('2d', { willReadFrequently: true }) as Ctx, out }
})

function frame(now: number) {
  const t = now / 1000, n = DF.flapFrames, x = BW / 2 + 95 * Math.sin(t * .45), y = BH / 2 + 42 * Math.sin(t * .9 + .6), ang = Math.atan2(42 * .9 * Math.cos(t * .9 + .6), 95 * .45 * Math.cos(t * .45))
  for (const { draw, g, out } of figures) {
    g.drawImage(place().art, FROM[0], FROM[1], BW, BH, 0, 0, BW, BH)
    FLIES.forEach(([fx, fy, a], i) => {
      const [fly, shade] = wear(save.color)(head(a), Math.floor(t * FLY.beat * n + i * 3) % n), half = fly.width >> 1, by = fy + Math.sin(t * 2 + i) * 1.5
      g.drawImage(shade, Math.round(fx + FLY.height * .45) - half, Math.round(by + FLY.height * .7) - half)
      g.drawImage(fly, Math.round(fx) - half, Math.round(by) - half)
    })
    being(g, x, y, ang, t, draw)
    out.imageSmoothingEnabled = false
    out.drawImage(g.canvas, 0, 0, BW * S, BH * S)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
