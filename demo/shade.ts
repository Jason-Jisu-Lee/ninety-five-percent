import { dither } from '../core/draw/dither'
import { clamp } from '../core/math/clamp'
import { save } from '../core/save/save'
import { ctx, mk } from '../core/screen/canvas'
import { FLY } from '../data/dragonfly/flight'
import { H, W } from '../data/look/screen'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'
import { stems } from '../world/place/stems'
import REC from './rest_path.json'

const SIZE = 180, S = 3, PAUSE = 1, SPREAD = .45
const here = place(), tall = here.perches.reduce((a, b) => b.h > a.h ? b : a), dx = tall.x - REC.reed[0], dy = tall.y - REC.reed[1]
const X0 = clamp(tall.x - 40, 0, W - SIZE), Y0 = clamp(tall.y - 150, 0, H - SIZE), END = REC.path.at(-1)![0] + PAUSE, reeds = stems(here)

const px = here.art.getContext('2d')!.getImageData(0, 0, W, H).data, tones = new Set([...here.look.reed, ...here.look.head].map(c => parseInt(c.slice(1), 16)))
const reed = new Uint8Array(W * H), foot = new Int16Array(W * H)
for (let i = 0; i < W * H; i++) reed[i] = +tones.has(px[i * 4] << 16 | px[i * 4 + 1] << 8 | px[i * 4 + 2])
for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++) {
  const i = y * W + x
  if (!reed[i]) continue
  let f = y
  if (y < H - 1) for (let c = Math.max(0, x - 1); c <= Math.min(W - 1, x + 1); c++) f = Math.max(f, foot[i + W - x + c])
  foot[i] = f
}
const cast = ctx(mk(W, H))
cast.fillStyle = '#000'
for (let i = 0; i < W * H; i++) {
  if (!reed[i]) continue
  const x = i % W, y = i / W | 0, sx = Math.round(x + (foot[i] - y) / .7 * SPREAD), sy = foot[i]
  if (sx < W && !reed[sy * W + sx] && dither(sx, sy, .5)) cast.fillRect(sx, sy, 1, 1)
}

type Spot = (x: number, y: number, h: number) => [number, number]
const OPTIONS: [name: string, about: string, spot: Spot, cast: boolean][] = [
  ['Now', 'For comparison. Its shadow lands far out on the water while the cattails cast none.', (x, y, h) => [x + h * SPREAD, y], false],
  ['Reeds cast shadows', 'Every stem and cattail head casts a shadow onto the water with the same light as the dragonfly, so the perched dragonfly’s shadow sits at the end of the cattail’s shadow.', (x, y, h) => [x + h * SPREAD, y], true],
  ['Shadow straight below', 'Light from straight above: the shadow sits under the dragonfly’s ground point. On the cattail it hides at the foot of the stems, and the gap between dragonfly and shadow shows height.', (x, y) => [x, y], false],
  ['Shadow stays close', 'The shadow keeps the small offset of normal flight, so it follows the dragonfly up the cattail instead of falling far away.', (x, y, h) => [x + FLY.height * SPREAD, y - (h - FLY.height) * .7], false],
]

const main = document.querySelector('main')!
const figs = OPTIONS.map(([name, about, spot, shadows], i) => {
  const part = main.appendChild(document.createElement('section')), title = part.appendChild(document.createElement('h2')), no = title.appendChild(document.createElement('b'))
  no.textContent = String(i + 1)
  title.append(name)
  part.appendChild(document.createElement('p')).textContent = about
  return { spot, shadows, g: ctx(mk(SIZE, SIZE)), out: ctx(part.appendChild(mk(SIZE * S, SIZE * S))) }
})
let rate = 1, clock = 0, last = 0
document.querySelectorAll<HTMLButtonElement>('nav button').forEach((b, _, all) => b.onclick = () => {
  ;[rate, clock] = [+b.dataset.r!, 0]
  all.forEach(k => k.classList.toggle('on', k === b))
})

function frame(ms: number) {
  clock = (clock + (last ? Math.min(.05, (ms - last) / 1000) : 0) * rate) % END
  last = ms
  const at = REC.path.findIndex(p => p[0] >= clock), [, rx, ry, h, heading, flap, lean] = REC.path[at < 0 ? REC.path.length - 1 : at], x = rx + dx, y = ry + dy
  const [fly, shade] = wear(save.color)(heading, flap, 0, lean), half = fly.width >> 1, sx = Math.round(x), sy = Math.round(y - h * .7)
  for (const { spot, shadows, g, out } of figs) {
    const [hx, hy] = spot(x, y, h)
    g.setTransform(1, 0, 0, 1, -X0, -Y0)
    g.drawImage(here.art, 0, 0)
    if (shadows) g.drawImage(cast.canvas, 0, 0)
    g.drawImage(shade, Math.round(hx) - half, Math.round(hy) - half)
    reeds.under(g)
    g.drawImage(fly, sx - half, sy - half)
    reeds.over(g, sx, sy, y)
    out.imageSmoothingEnabled = false
    out.drawImage(g.canvas, 0, 0, SIZE * S, SIZE * S)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
