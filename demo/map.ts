import { hash } from '../core/math/noise'
import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { H, W } from '../data/look/screen'
import { SHAPES } from '../world/creatures/shapes'
import { wear } from '../world/dragonfly/sprite/sheet'
import { marsh } from '../world/place/marsh'
import { bug, type Pose } from './paint'

const OAK = ['#16382a', '#235538', '#3a7a44', '#6fa556'], STONE = ['#3c464e', '#5f6b74', '#8b979a', '#c3cac4'], DARK = '#0c1f1a'
const TREE = [[.5, .19, .25], [.24, .3, .21], [.77, .31, .21], [.13, .55, .2], [.5, .48, .25], [.87, .57, .2], [.3, .78, .23], [.56, .83, .21], [.8, .8, .2]]
const BUSH = [[[.34, .42, .3], [.68, .4, .27], [.5, .64, .3]], [[.4, .5, .36], [.66, .52, .3]], [[.5, .5, .42]], [[.3, .5, .28], [.55, .4, .3], [.74, .58, .26], [.48, .68, .26]]]
const SIT: Pose = [[.3, false]], UNDER = .35
const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const mk = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h })
const place = marsh(47), main = document.querySelector('main')!

function leafy(size: number, lobes: number[][], clump: number, seed: number, keep?: (dx: number, dy: number) => boolean) {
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
    if (inside < 0 || keep && !keep(x / size - .5, y / size - .5)) continue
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

const land = mk(W, H), lg = land.getContext('2d')!
lg.drawImage(place.art, 0, 0)
const dry = (x: number, y: number, r: number) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([dx, dy]) => x + dx > 2 && x + dx < W - 2 && y + dy > 2 && y + dy < H - 2 && !place.wet(x + dx, y + dy))
function spot(x: number, y: number, r: number) {
  for (let d = 0; d < 60; d += 4) for (let a = 0; a < 6.3; a += .8) {
    const px = Math.round(x + Math.cos(a) * d), py = Math.round(y + Math.sin(a) * d)
    if (dry(px, py, r)) return [px, py]
  }
  return [x, y]
}

function bush(x: number, y: number, size: number, seed: number, flowers = false) {
  const [px, py] = spot(x, y, size * .3), c = leafy(size, BUSH[seed % BUSH.length], size > 44 ? 7 : 5, seed)
  if (flowers) {
    const g = c.getContext('2d')!, data = g.getImageData(0, 0, size, size).data
    for (let i = 0, n = 0; i < 400 && n < size / 5; i++) {
      const bx = 4 + Math.floor(hash(i, seed, 1) * (size - 8)), by = 4 + Math.floor(hash(i, seed, 2) * (size - 8))
      if (!data[(by * size + bx) * 4 + 3] || !data[((by + 2) * size + bx + 2) * 4 + 3]) continue
      g.fillStyle = n % 3 ? '#f0a3b6' : '#f4efe1'
      g.fillRect(bx, by, 2, 2)
      g.fillStyle = '#c96a8a'
      g.fillRect(bx + 1, by + 1, 1, 1)
      n++
    }
  }
  put(lg, c, px, py)
}

function boulder(x: number, y: number, rx: number, ry: number, seed: number, moss = .5) {
  const [px, py] = spot(x, y, rx * .7), c = mk(rx * 2 + 2, ry * 2 + 2), cg = c.getContext('2d')!
  for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
    const dx = i / rx, dy = j / ry, wob = (hash(Math.round(Math.atan2(j, i) * 3), seed, 3) - .5) * .16, d = dx * dx + dy * dy + wob
    if (d > 1) continue
    cg.fillStyle = STONE[Math.min(3, Math.max(0, Math.round(2.4 - 1.5 * (dx * .5 + dy * .9) - 1.2 * Math.max(0, d - .6) / .4 + (hash(i >> 1, j >> 1, seed) - .5) * .5)))]
    cg.fillRect(i + rx + 1, j + ry + 1, 1, 1)
  }
  put(lg, c, px, py)
  if (moss) put(lg, leafy(rx * 2 + 2, [[.5, .5, .62]], 4, seed, (dx, dy) => dx * .8 + dy * 1.4 < -.3 + moss * .5 + (hash(Math.round(dx * 9), Math.round(dy * 9), seed) - .5) * .25 && Math.abs(dy) < ry / rx * .5), px, py - 1, 0)
  return [px, py]
}

function fern(x: number, y: number, seed: number, big = 1) {
  const [px, py] = spot(x, y, 3)
  for (let i = 0; i < 9; i++) {
    const a = i * .7 + hash(i, seed, 2), long = (7 + hash(i, seed, 5) * 5) * big, c = Math.cos(a), s = Math.sin(a) * .7
    for (let d = 1; d <= long; d++) {
      const fx = Math.round(px + c * d), fy = Math.round(py + s * d), w = d % 2 ? Math.max(0, Math.round(2.4 * big * (1 - d / long))) : 0
      lg.fillStyle = OAK[1]
      lg.fillRect(fx + 1, fy + 2, 1, 1)
      lg.fillStyle = d > long * .6 ? OAK[3] : OAK[2]
      lg.fillRect(fx, fy, 1, 1)
      for (let k = 1; k <= w; k++) for (const e of [-1, 1]) lg.fillRect(Math.round(fx - s * k * e * 1.4), Math.round(fy + c * k * e), 1, 1)
    }
  }
}

function caps(x: number, y: number, list: number[][]) {
  const [px, py] = spot(x, y, 4)
  for (const [dx, dy, r] of list) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + .5) {
      lg.fillStyle = DARK
      lg.globalAlpha = .4
      lg.fillRect(Math.round(px + dx + i + 1), Math.round(py + dy + j + 2), 1, 1)
      lg.globalAlpha = 1
      lg.fillStyle = i + j < -r * .5 ? '#e8a078' : i + j > r * .9 ? '#8a3420' : '#c4532f'
      lg.fillRect(Math.round(px + dx + i), Math.round(py + dy + j), 1, 1)
    }
    lg.fillStyle = '#f4efe1'
    lg.fillRect(Math.round(px + dx - 1), Math.round(py + dy - 1), 1, 1)
  }
}

const rockA = boulder(292, 246, 21, 13, 50, .6)
boulder(rockA[0] + 24, rockA[1] + 9, 8, 5, 51, .3)
boulder(rockA[0] - 20, rockA[1] + 12, 5, 3, 52, 0)
bush(rockA[0] - 12, rockA[1] - 26, 40, 7)
;[[-22, 2, 1.2], [-12, 15, .9], [16, 18, 1], [30, -4, .7]].forEach(([dx, dy, b], i) => fern(rockA[0] + dx, rockA[1] + dy, 70 + i, b))
caps(rockA[0] - 6, rockA[1] + 17, [[0, 0, 3], [7, 2, 2], [-5, 3, 1.5]])
const rockB = boulder(520, 150, 15, 9, 53, .45)
boulder(rockB[0] - 17, rockB[1] + 6, 6, 4, 54, .5)
;[[14, 8, .9], [-8, 12, .7]].forEach(([dx, dy, b], i) => fern(rockB[0] + dx, rockB[1] + dy, 80 + i, b))
boulder(64, 318, 11, 7, 55, .7)
bush(196, 34, 44, 3)
bush(218, 54, 28, 4)
bush(600, 56, 58, 0)
bush(628, 78, 34, 5)
bush(574, 76, 26, 6)
bush(606, 92, 50, 9, true)
bush(238, 322, 40, 2)
bush(44, 300, 30, 10)
bush(334, 30, 36, 13, true)
bush(352, 44, 24, 14)
bush(498, 306, 44, 17, true)
bush(476, 322, 26, 18)
;[[176, 214, 1.2], [188, 226, .9], [166, 228, 1], [200, 212, .7], [150, 236, .8], [206, 236, .6], [36, 280, 1], [50, 288, .7], [584, 286, 1.1], [598, 296, .8], [572, 300, .7], [470, 200, .9]].forEach(([x, y, b], i) => fern(x, y, 60 + i, b))
caps(132, 228, [[0, 0, 3], [8, 3, 2], [-6, 4, 2], [3, 9, 1.5], [14, -3, 1.5]])
caps(96, 244, [[0, 0, 2], [6, 2, 1.5]])

const view = main.appendChild(mk(W, H)), g = view.getContext('2d')!
const big = leafy(330, TREE, 10, 3), far = leafy(210, TREE, 10, 9), tops = [[big, [0, 96]], [far, [650, 372]]] as const, shades = tops.map(([c]) => shade(c))

function units(t: number, shadow: boolean) {
  const n = DF.flapFrames, a = t * .45, fx = 120 + Math.cos(a) * 100, fy = 120 + Math.sin(a) * 80, ang = a + Math.PI / 2
  const head = (Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings + DF.headings) % DF.headings
  const [fly, dim] = wear('azure')(head, Math.floor(t * FLY.beat * n) % n), half = fly.width >> 1
  const w = Math.sin(t * .35), right = Math.cos(t * .35) > 0, b = t * .8
  if (shadow) g.drawImage(dim, Math.round(fx + 7) - half, Math.round(fy) - half)
  bug(g, SHAPES.stagbeetle, 110 + w * 80, 190, 0, right ? 0 : Math.PI, SIT, t, { shadow, g: Math.sin(t * 10) })
  bug(g, SHAPES.mantis, 70, 110 + w * 50, 0, right ? Math.PI / 2 : -Math.PI / 2, SIT, t, { shadow, g: Math.sin(t * 10) })
  bug(g, SHAPES.wasp, 100 + Math.cos(b) * 80, 60 + Math.sin(b) * 40, 16, b + Math.PI / 2, [[(t * 14) % 1 >= .5 ? .45 : 1, false]], t, { shadow })
  if (!shadow) g.drawImage(fly, Math.round(fx) - half, Math.round(fy - 11) - half)
}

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
