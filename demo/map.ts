import { hash } from '../core/math/noise'
import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { H, W } from '../data/look/screen'
import { SHAPES } from '../world/creatures/shapes'
import { wear } from '../world/dragonfly/sprite/sheet'
import { marsh } from '../world/place/marsh'
import { KINDS } from './kinds'
import { bug, type Pose } from './paint'

const OAK = ['#16382a', '#235538', '#3a7a44', '#6fa556'], STONE = ['#3c464e', '#5f6b74', '#8b979a', '#c3cac4'], DARK = '#0c1f1a'
const TREE = [[.5, .19, .25], [.24, .3, .21], [.77, .31, .21], [.13, .55, .2], [.5, .48, .25], [.87, .57, .2], [.3, .78, .23], [.56, .83, .21], [.8, .8, .2]]
const BUSH = [[.34, .42, .3], [.68, .4, .27], [.5, .64, .3]]
const SIT: Pose = [[.3, false]], UNDER = .35
const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const mk = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h })

function leafy(size: number, lobes: number[][], clump: number, seed: number, moss?: (dx: number, dy: number) => boolean) {
  const c = mk(size, size), g = c.getContext('2d')!, img = g.createImageData(size, size), cols = OAK.map(rgb)
  const list = lobes.map(([x, y, r]) => [.5 + (x - .5) * .8, .5 + (y - .5) * .8, r * .8])
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let v = 0, inside = -1
    for (const [lx, ly, lr] of list) {
      const r = lr * size, dx = (x - lx * size) / r, dy = (y - ly * size) / r, d = dx * dx + dy * dy
      if (d >= 1) continue
      inside = Math.max(inside, 1 - d)
      v = 2.9 - 1.25 * (dx * .45 + dy * .9) - 1.4 * Math.max(0, d - .55) / .45
    }
    if (inside < 0 || moss && !moss(x / size - .5, y / size - .5)) continue
    const cx = Math.floor(x / clump), cy = Math.floor(y / clump)
    let best = 9, lit = 0
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const ex = x - (cx + i + hash(cx + i, cy + j, seed)) * clump, ey = y - (cy + j + hash(cx + i, cy + j, seed + 4)) * clump, d = Math.hypot(ex, ey) / (clump * .8)
      if (d < best) [best, lit] = [d, -(ex + ey) / clump * .35]
    }
    const bump = Math.max(0, 1 - best)
    if (inside + (bump - .5) * .3 < .04) continue
    img.data.set([...cols[Math.min(3, Math.max(0, Math.round(v + (bump - .5) * 1.5 + lit) - 1))], 255], (y * size + x) * 4)
  }
  g.putImageData(img, 0, 0)
  return c
}

function shade(c: HTMLCanvasElement) {
  const s = mk(c.width, c.height), g = s.getContext('2d')!
  g.drawImage(c, 0, 0)
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = DARK
  g.fillRect(0, 0, s.width, s.height)
  return s
}

function put(g: CanvasRenderingContext2D, c: HTMLCanvasElement, x: number, y: number, drop = 3) {
  g.globalAlpha = .4
  g.drawImage(shade(c), Math.round(x - c.width / 2) + drop, Math.round(y - c.height / 2) + drop + 1)
  g.globalAlpha = 1
  g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2))
}

function boulder(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, seed: number) {
  const c = mk(rx * 2 + 2, ry * 2 + 2), cg = c.getContext('2d')!
  for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
    const dx = i / rx, dy = j / ry, d = dx * dx + dy * dy
    if (d > 1) continue
    cg.fillStyle = STONE[Math.min(3, Math.max(0, Math.round(2.4 - 1.5 * (dx * .5 + dy * .9) - 1.2 * Math.max(0, d - .6) / .4)))]
    cg.fillRect(i + rx + 1, j + ry + 1, 1, 1)
  }
  put(g, c, x, y)
  put(g, leafy(rx * 2 + 2, [[.5, .5, .62]], 5, seed, (dx, dy) => dx * .8 + dy * 1.3 < -.12 + (hash(Math.round(dx * 9), Math.round(dy * 9), seed) - .5) * .2), x, y - 1, 0)
}

function fern(g: CanvasRenderingContext2D, x: number, y: number, seed: number) {
  for (let i = 0; i < 9; i++) {
    const a = i * .7 + hash(i, seed, 2), long = 8 + hash(i, seed, 5) * 5, c = Math.cos(a), s = Math.sin(a) * .7
    for (let d = 1; d <= long; d++) {
      const px = Math.round(x + c * d), py = Math.round(y + s * d), w = d % 2 ? Math.max(0, Math.round(2.4 * (1 - d / long))) : 0
      g.fillStyle = OAK[1]
      g.fillRect(px + 1, py + 2, 1, 1)
      g.fillStyle = d > long * .6 ? OAK[3] : OAK[2]
      g.fillRect(px, py, 1, 1)
      for (let k = 1; k <= w; k++) for (const e of [-1, 1]) g.fillRect(Math.round(px - s * k * e * 1.4), Math.round(py + c * k * e), 1, 1)
    }
  }
}

function caps(g: CanvasRenderingContext2D, x: number, y: number) {
  for (const [dx, dy, r] of [[0, 0, 3], [7, 3, 2], [-5, 4, 2], [3, 8, 1.5]]) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + .5) {
      g.fillStyle = DARK
      g.globalAlpha = .4
      g.fillRect(Math.round(x + dx + i + 1), Math.round(y + dy + j + 2), 1, 1)
      g.globalAlpha = 1
      g.fillStyle = i + j < -r * .5 ? '#e8a078' : i + j > r * .9 ? '#8a3420' : '#c4532f'
      g.fillRect(Math.round(x + dx + i), Math.round(y + dy + j), 1, 1)
    }
    g.fillStyle = '#f4efe1'
    g.fillRect(Math.round(x + dx - 1), Math.round(y + dy - 1), 1, 1)
    if (r > 2) g.fillRect(Math.round(x + dx + 1), Math.round(y + dy + 1), 1, 1)
  }
}

function blossom(c: HTMLCanvasElement, seed: number) {
  const g = c.getContext('2d')!, data = g.getImageData(0, 0, c.width, c.height).data
  for (let i = 0, n = 0; i < 400 && n < 9; i++) {
    const x = 4 + Math.floor(hash(i, seed, 1) * (c.width - 8)), y = 4 + Math.floor(hash(i, seed, 2) * (c.height - 8))
    if (!data[(y * c.width + x) * 4 + 3] || !data[((y + 2) * c.width + x + 2) * 4 + 3]) continue
    g.fillStyle = n % 3 ? '#f0a3b6' : '#f4efe1'
    g.fillRect(x, y, 2, 2)
    g.fillStyle = '#c96a8a'
    g.fillRect(x + 1, y + 1, 1, 1)
    n++
  }
  return c
}

const ITEMS: [name: string, marks: number[][]][] = [
  ['Bushes', [[268, 70], [240, 322], [600, 58]]],
  ['Flowering shrubs', [[496, 306], [330, 28]]],
  ['A second, smaller tree in the bottom right corner', [[586, 318]]],
  ['Mossy boulders', [[284, 236], [520, 140]]],
  ['Ferns', [[176, 216], [44, 296], [470, 196], [612, 300]]],
  ['Mushrooms', [[150, 250], [560, 336]]],
]

const art = marsh(47).art, main = document.querySelector('main')!, big = leafy(330, TREE, 10, 3), far = leafy(210, TREE, 10, 9), TOP = [0, 96], LOW = [650, 372]
const land = mk(W, H), lg = land.getContext('2d')!
lg.drawImage(art, 0, 0)
ITEMS[0][1].forEach(([x, y], i) => [[0, 0, 44], [26, 10, 34], [-20, 14, 30]].slice(0, i ? 2 : 3).forEach(([dx, dy, s], j) => put(lg, leafy(s, BUSH, 6, i * 5 + j), x + dx, y + dy)))
ITEMS[1][1].forEach(([x, y], i) => put(lg, blossom(leafy(46, BUSH, 6, 30 + i), 40 + i), x, y))
ITEMS[3][1].forEach(([x, y], i) => boulder(lg, x, y, i ? 12 : 15, i ? 8 : 10, 50 + i))
ITEMS[4][1].forEach(([x, y], i) => fern(lg, x, y, 60 + i))
ITEMS[5][1].forEach(([x, y]) => caps(lg, x, y))

const wrap = main.appendChild(document.createElement('div'))
wrap.className = 'map'
const view = wrap.appendChild(mk(W, H)), g = view.getContext('2d')!
wrap.insertAdjacentHTML('beforeend', ITEMS.flatMap(([, marks], i) => marks.map(([x, y]) => `<i style="left:${x * 2 + 30}px;top:${y * 2 - 30}px">${i + 1}</i>`)).join(''))
main.insertAdjacentHTML('beforeend', '<section>' + ITEMS.map(([name], i) => `<p><b>${i + 1}</b>${name}</p>`).join('') + '</section>')

const stag = KINDS.find(k => k.name === 'Stag beetle')!, mantis = KINDS.find(k => k.name === 'Mantis')!, wasp = KINDS.find(k => k.name === 'Wasp')!

function units(t: number, shadow: boolean) {
  const n = DF.flapFrames, a = t * .45, fx = 120 + Math.cos(a) * 100, fy = 120 + Math.sin(a) * 80, ang = a + Math.PI / 2
  const head = (Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings + DF.headings) % DF.headings
  const [fly, dim] = wear('azure')(head, Math.floor(t * FLY.beat * n) % n), half = fly.width >> 1
  const w = Math.sin(t * .35), right = Math.cos(t * .35) > 0, b = t * .8
  if (shadow) g.drawImage(dim, Math.round(fx + 7) - half, Math.round(fy) - half)
  bug(g, stag.make, 110 + w * 80, 190, 0, right ? 0 : Math.PI, SIT, t, { shadow, g: Math.sin(t * 10) })
  bug(g, mantis.make, 70, 110 + w * 50, 0, right ? Math.PI / 2 : -Math.PI / 2, SIT, t, { shadow, g: Math.sin(t * 10) })
  bug(g, SHAPES.wasp, 100 + Math.cos(b) * 80, 60 + Math.sin(b) * 40, 16, b + Math.PI / 2, wasp.flap(t, 3), t, { shadow })
  if (!shadow) g.drawImage(fly, Math.round(fx) - half, Math.round(fy - 11) - half)
}

const tops = [[big, TOP], [far, LOW]] as const, shades = tops.map(([c]) => shade(c))

function frame(ms: number) {
  const t = ms / 1000
  g.globalAlpha = 1
  g.drawImage(land, 0, 0)
  g.globalAlpha = .4
  tops.forEach(([c, [x, y]], i) => g.drawImage(shades[i], x - c.width / 2 + 7, y - c.height / 2 + 9))
  g.globalAlpha = 1
  units(t, true)
  units(t, false)
  for (const [c, [x, y]] of tops) g.drawImage(c, x - c.width / 2, y - c.height / 2)
  g.globalAlpha = UNDER
  units(t, true)
  units(t, false)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
