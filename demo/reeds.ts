import { save } from '../core/save/save'
import { ctx, mk } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'

const BW = 200, BH = 130, S = 3, SPEED = 30, NEAR = 16
const OPTIONS: [name: string, about: string, under: boolean, front: boolean, fade: boolean][] = [
  ['Now', 'For comparison: the dragonfly and its shadow are always painted over the reeds.', false, false, false],
  ['Passes behind', 'A reed whose foot is closer to the viewer than the dragonfly covers it, so it flies between the stems. The shadow is unchanged.', false, true, false],
  ['Shadow under reeds', 'The shadow falls on the water between the stems instead of lying over them. The dragonfly stays on top.', true, false, false],
  ['Both', 'The shadow slips under the reeds and the dragonfly passes behind the stems in front of it.', true, true, false],
  ['Both, see-through', 'Like 4, but stems in front of the dragonfly turn half see-through near it, so it never disappears behind them.', true, true, true],
]

const zone = place().zones.filter(z => z.kind === 'reeds').reduce((a, b) => Math.abs(b.x - 320) + Math.abs(b.y - 180) < Math.abs(a.x - 320) + Math.abs(a.y - 180) ? b : a)
const X0 = Math.round(Math.min(640 - BW, Math.max(0, zone.x - BW / 2))), Y0 = Math.round(Math.min(360 - BH, Math.max(0, zone.y - BH / 2 + 10))), FOOT = zone.y + 24
const art = ctx(mk(BW, BH))
art.drawImage(place().art, X0, Y0, BW, BH, 0, 0, BW, BH)
const px = art.getImageData(0, 0, BW, BH), hex = (s: string) => parseInt(s.slice(1), 16), look = place().look as unknown as Record<string, string[]>
const tones = new Set([...look.reed, ...look.head].map(hex)), reed = new Uint8Array(BW * BH), foot = new Int16Array(BW * BH)
for (let i = 0; i < BW * BH; i++) reed[i] = +tones.has(px.data[i * 4] << 16 | px.data[i * 4 + 1] << 8 | px.data[i * 4 + 2])
for (let y = BH - 1; y >= 0; y--) for (let x = 0; x < BW; x++) {
  const i = y * BW + x
  if (!reed[i]) continue
  const below = y < BH - 1 ? [x - 1, x, x + 1].filter(c => c >= 0 && c < BW).map(c => foot[(y + 1) * BW + c]) : []
  foot[i] = Math.max(y, ...below)
}
const layer = (keep: (i: number) => number) => {
  const img = new ImageData(BW, BH)
  for (let i = 0; i < BW * BH; i++) {
    const a = keep(i)
    if (!a) continue
    img.data.set([px.data[i * 4], px.data[i * 4 + 1], px.data[i * 4 + 2], a * 255], i * 4)
  }
  const c = ctx(mk(BW, BH))
  c.putImageData(img, 0, 0)
  return c.canvas
}
const stems = layer(i => reed[i])
const head = (ang: number) => ((Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings) + DF.headings) % DF.headings

const main = document.querySelector('main')!
const figures = OPTIONS.map(([name, about, under, front, fade], i) => {
  const part = main.appendChild(document.createElement('section')), title = part.appendChild(document.createElement('h2')), no = title.appendChild(document.createElement('b'))
  no.textContent = String(i + 1)
  title.append(name)
  part.appendChild(document.createElement('p')).textContent = about
  return { under, front, fade, g: ctx(mk(BW, BH)), out: ctx(part.appendChild(mk(BW * S, BH * S))) }
})

function frame(now: number) {
  const t = now / 1000, lap = BW / SPEED + 1, k = t % (lap * 2), back = k >= lap, u = (k % lap) / (lap - 1), n = DF.flapFrames
  const gx = back ? BW + 10 - u * (BW + 20) : -10 + u * (BW + 20), gy = (back ? FOOT + 6 : FOOT - 30) - Y0 + Math.sin(t * 1.3) * 3, ang = back ? Math.PI : 0
  const [fly, shade] = wear(save.color)(head(ang), Math.floor(t * FLY.beat * n) % n), half = fly.width >> 1, h = FLY.height, sx = Math.round(gx), sy = Math.round(gy - h * .7)
  const cover = (fade: boolean) => layer(i => reed[i] && foot[i] > gy ? fade && Math.hypot(i % BW - sx, (i / BW | 0) - sy) < NEAR ? .5 : 1 : 0)
  for (const { under, front, fade, g, out } of figures) {
    g.drawImage(art.canvas, 0, 0)
    g.drawImage(shade, Math.round(gx + h * .45) - half, Math.round(gy) - half)
    if (under) g.drawImage(stems, 0, 0)
    g.drawImage(fly, sx - half, sy - half)
    if (front) g.drawImage(cover(fade), 0, 0)
    out.imageSmoothingEnabled = false
    out.drawImage(g.canvas, 0, 0, BW * S, BH * S)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
