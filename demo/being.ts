import type { Ctx } from '../core/screen/canvas'

export const L = 52, R = 37, SIZE = R * 2 + 1, HIGH = 26
export type Paint = (x: number, y: number, col: number, a?: number) => void
export type Draw = (at: Paint, grid: Uint8Array, x0: number, y0: number, t: number, glare: number, under: (x: number, y: number) => number) => void

const WINGS = [[.28, 1.4, .14, 0], [.28, -1.4, .14, 0], [.2, 1.75, .18, Math.PI / 2], [.2, -1.75, .18, Math.PI / 2]]
const ell = (x: number, y: number, rx: number, ry: number) => (x / rx) ** 2 + (y / ry) ** 2 < 1

export const hash = (a: number, b: number) => {
  let h = Math.imul(a, 374761393) + Math.imul(b, 668265263)
  h = Math.imul(h ^ h >>> 13, 1274126177)
  return ((h ^ h >>> 16) >>> 0) / 4294967296
}

function cell(u: number, v: number, wings: number[][]) {
  const a = Math.abs(v)
  if (ell(u - .45 * L, a - .055 * L, .05 * L, .045 * L)) return 3
  if (ell(u - .41 * L, v, .075 * L, .1 * L)) return 1
  if (u > .47 * L && u < .56 * L && Math.abs(a - (.045 * L - (u - .47 * L) * .45)) < .8) return 1
  if (ell(u - .25 * L, v, .13 * L, .1 * L)) return 1
  if (u < .15 * L && u > -.58 * L) {
    const k = (.15 * L - u) / (.73 * L)
    if (a < .065 * L * (1 - k) + .03 * L * k) return Math.round(.15 * L - u) % 5 === 4 ? 4 : 1
  }
  for (const [root, c, s, len, half] of wings) {
    const du = u - root, along = du * c + v * s, across = -du * s + v * c
    if (along > 0 && ell(along - len / 2, across, len / 2, half)) return 2
  }
  return 0
}

let kept = { ang: NaN, t: NaN, grid: new Uint8Array(0) }
export function shape(ang: number, t: number) {
  if (kept.ang === ang && kept.t === t) return kept.grid
  const grid = new Uint8Array(SIZE * SIZE), c = Math.cos(ang), s = Math.sin(ang), beat = t * Math.PI * 2 * 7
  const wings = WINGS.map(([root, phi, chord, lag]) => {
    const f = phi + Math.sign(phi) * .12 * Math.sin(beat + lag)
    return [root * L, Math.cos(f), Math.sin(f), .56 * L * (.8 + .2 * Math.cos(beat + lag)), chord * L / 2]
  })
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) grid[(y + R) * SIZE + x + R] = cell(x * c + y * s, -x * s + y * c, wings)
  kept = { ang, t, grid }
  return grid
}

const edge = (grid: Uint8Array, i: number) => !grid[i - 1] || !grid[i + 1] || !grid[i - SIZE] || !grid[i + SIZE]
const is = (v: number, k?: number) => v > 0 && (k === undefined || v === k)
const touch = (grid: Uint8Array, i: number, k?: number) => is(grid[i - 1], k) || is(grid[i + 1], k) || is(grid[i - SIZE], k) || is(grid[i + SIZE], k)
const each = (grid: Uint8Array, x0: number, y0: number, fn: (c: number, x: number, y: number, i: number) => void) => grid.forEach((c, i) => fn(c, x0 + i % SIZE, y0 + (i / SIZE | 0), i))

export function being(g: Ctx, x: number, y: number, ang: number, t: number, draw: Draw, glare = 0) {
  const grid = shape(ang, t), x0 = Math.round(x) - R, y0 = Math.round(y) - R, bx = x0 - 8, by = y0 - 2, bw = SIZE + 16 + HIGH, bh = SIZE + 4 + HIGH
  const img = g.getImageData(bx, by, bw, bh), d = img.data, base = d.slice()
  const at: Paint = (px, py, col, a = 1) => {
    const ix = px - bx, iy = py - by
    if (ix < 0 || iy < 0 || ix >= bw || iy >= bh) return
    const j = (iy * bw + ix) * 4
    d[j] += ((col >> 16 & 255) - d[j]) * a
    d[j + 1] += ((col >> 8 & 255) - d[j + 1]) * a
    d[j + 2] += ((col & 255) - d[j + 2]) * a
  }
  const under = (px: number, py: number) => {
    const j = (Math.min(bh - 1, Math.max(0, py - by)) * bw + Math.min(bw - 1, Math.max(0, px - bx))) * 4
    return base[j] << 16 | base[j + 1] << 8 | base[j + 2]
  }
  each(grid, Math.round(x0 + HIGH * .45), Math.round(y0 + HIGH * .7), (c, px, py) => c && c !== 3 && (px + py) % (c === 2 ? 4 : 2) === 0 && at(px, py, 0, .3))
  draw(at, grid, x0, y0, t, glare, under)
  g.putImageData(img, bx, by)
}

const shadow: Draw = (at, grid, x0, y0, t, glare) => {
  const glow = Math.min(1, .7 + .3 * Math.sin(t * 4) + glare)
  each(grid, x0, y0, (c, x, y, i) => {
    if (!c) return touch(grid, i) && at(x, y, 0, .22)
    if (c === 3) return at(x, y, glare ? 0xffd2c8 : 0xff3b30, glow)
    if (c === 2) return at(x, y, 0x06060b, edge(grid, i) ? .9 : .55)
    at(x, y, c === 4 ? 0x17172a : 0x06060b)
    if (touch(grid, i, 3)) at(x, y, 0xff3b30, .35 * glow)
  })
  if (glare) each(grid, x0, y0, (c, x, y, i) => !c && touch(grid, i) && at(x, y, 0xff3b30, .5 * glare))
}

const shimmer: Draw = (at, grid, x0, y0, t, _, under) => {
  const show = t % 3.2 < .16
  each(grid, x0, y0, (c, x, y, i) => {
    if (!c) return
    if (c === 3) return at(x, y, 0xffffff, .45)
    const bg = under(x + Math.round(2 * Math.sin(y * .5 + t * 6)), y + Math.round(1.5 * Math.cos(x * .5 + t * 5)))
    at(x, y, Math.min(255, (bg >> 16) + 22) << 16 | Math.min(255, (bg >> 8 & 255) + 26) << 8 | Math.min(255, (bg & 255) + 34))
    if (edge(grid, i)) at(x, y, 0xdff3ff, .25 + .3 * Math.sin(t * 7 + (x + y) * .35))
    if (show) at(x, y, 0x0a0a14, c === 2 ? .4 : .7)
  })
}

const space: Draw = (at, grid, x0, y0, t) => {
  const drift = Math.floor(t * 3)
  each(grid, x0, y0, (c, x, y, i) => {
    if (!c) return touch(grid, i) && at(x, y, 0x8f5cff, .3 + .2 * Math.sin(t * 3))
    if (c === 3) return at(x, y, 0xffffff)
    at(x, y, c === 2 ? 0x140a26 : 0x0c0517, c === 2 ? .75 : 1)
    const h = hash(x + drift, y)
    if (h < (c === 2 ? .015 : .035)) at(x, y, 0xf1e9ff, .5 + .5 * Math.sin(t * 5 + h * 900))
    else if (h < (c === 2 ? .03 : .07)) at(x, y, 0x7c5ad6, .8)
  })
}

const glitch: Draw = (at, grid, x0, y0, t) => {
  const tick = Math.floor(t * 14), back = t % 2.3 < .1 ? 4 : 0, off = (y: number) => hash(y / 3 | 0, tick) < .25 ? Math.round((hash((y / 3 | 0) + 99, tick) - .5) * 8) : 0
  each(grid, x0, y0, (c, x, y) => {
    if (!c) return
    at(x + off(y) - back - 1, y, 0xff2050, .5)
    at(x + off(y) - back + 1, y, 0x20e0ff, .5)
  })
  each(grid, x0, y0, (c, x, y, i) => {
    if (!c) return
    const px = x + off(y) - back
    if (c === 3) return at(px, y, 0xffffff)
    at(px, y, 0x050508, c === 2 ? .7 : 1)
    if (hash(i, tick * 7) < .08) at(px, y, 0xcfcfcf, .9)
  })
}

export const LOOKS: [name: string, about: string, draw: Draw][] = [
  ['Shadow', 'A black silhouette with two red eyes that pulse, and a faint dark haze around it.', shadow],
  ['Shimmer', 'Almost invisible: it bends the pond behind it, with a pale rim that crawls. It shows itself for a blink every few seconds.', shimmer],
  ['Void', 'A hole shaped like a dragonfly, full of drifting stars, with a violet glow and white eyes.', space],
  ['Glitch', 'A black shape that will not hold still: slices jump sideways, red and cyan fringes, static inside.', glitch],
]
