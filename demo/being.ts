import type { Ctx } from '../core/screen/canvas'

export const R = 26, SIZE = R * 2 + 1, HIGH = 26
export type Paint = (x: number, y: number, col: number, a?: number) => void
export type Draw = (at: Paint, grid: Uint8Array, x0: number, y0: number, t: number, ang: number, under: (x: number, y: number) => number) => void
export type Look = [name: string, about: string, draw: Draw, shade: boolean]

const BALLS = [[0, 0, 0, 0, 11], [2.6, 1.4, 0, 1, 8], [1.8, 3.2, 2, 3, 8], [3.4, 2.2, 4, 1.5, 7], [1.2, 3.8, 1, 5, 7]], REACH = 9

export const hash = (a: number, b: number) => {
  let h = Math.imul(a, 374761393) + Math.imul(b, 668265263)
  h = Math.imul(h ^ h >>> 13, 1274126177)
  return ((h ^ h >>> 16) >>> 0) / 4294967296
}

let kept = { t: NaN, grid: new Uint8Array(0) }
function mass(t: number) {
  if (kept.t === t) return kept.grid
  const grid = new Uint8Array(SIZE * SIZE), balls = BALLS.map(([a, b, p, q, r], i) => [i ? REACH * Math.sin(t * a + p) : 0, i ? REACH * Math.cos(t * b + q) : 0, r * r])
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    let f = 0
    for (const [bx, by, rr] of balls) f += rr / ((x - bx) ** 2 + (y - by) ** 2 + 1)
    grid[(y + R) * SIZE + x + R] = f > 1 ? 1 : f > .72 ? 2 : 0
  }
  kept = { t, grid }
  return grid
}

const each = (grid: Uint8Array, x0: number, y0: number, fn: (c: number, x: number, y: number, i: number) => void) => grid.forEach((c, i) => fn(c, x0 + i % SIZE, y0 + (i / SIZE | 0), i))

export function being(g: Ctx, x: number, y: number, ang: number, t: number, [, , draw, shade]: Look) {
  const grid = mass(t), x0 = Math.round(x) - R, y0 = Math.round(y) - R, bx = x0 - 10, by = y0 - 4, bw = SIZE + 20 + HIGH, bh = SIZE + 8 + HIGH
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
  if (shade) each(grid, Math.round(x0 + HIGH * .45), Math.round(y0 + HIGH * .7), (c, px, py) => c && (px + py) % (c === 2 ? 4 : 2) === 0 && at(px, py, 0, .3))
  draw(at, grid, x0, y0, t, ang, under)
  g.putImageData(img, bx, by)
}

const glitch: Draw = (at, grid, x0, y0, t) => {
  const tick = Math.floor(t * 14), back = t % 2.3 < .1 ? 4 : 0, off = (y: number) => hash(y / 3 | 0, tick) < .3 ? Math.round((hash((y / 3 | 0) + 99, tick) - .5) * 10) : 0
  each(grid, x0, y0, (c, x, y) => {
    if (!c) return
    at(x + off(y) - back - 1, y, 0xff2050, .5)
    at(x + off(y) - back + 1, y, 0x20e0ff, .5)
  })
  each(grid, x0, y0, (c, x, y, i) => {
    if (!c) return
    at(x + off(y) - back, y, 0x050508, c === 2 ? .75 : 1)
    if (hash(i, tick * 7) < .08) at(x + off(y) - back, y, 0xcfcfcf, .9)
  })
  for (let k = 0; k < 4; k++) {
    if (hash(k, tick) > .5) continue
    const sx = x0 + Math.round(hash(k + 7, tick) * SIZE), sy = y0 + Math.round(hash(k + 13, tick) * SIZE), w = 2 + Math.round(hash(k + 21, tick) * 6)
    for (let i = 0; i < w; i++) at(sx + i, sy, 0x050508)
    at(sx - 1, sy, 0xff2050, .6)
    at(sx + w, sy, 0x20e0ff, .6)
  }
}

const censor: Draw = (at, grid, x0, y0, t) => {
  const B = 5
  each(grid, x0, y0, (_, x, y, i) => {
    const bx = i % SIZE / B | 0, by = (i / SIZE | 0) / B | 0
    if (!grid[Math.min(SIZE - 1, by * B + 2) * SIZE + Math.min(SIZE - 1, bx * B + 2)]) return
    const v = 18 + hash(bx * 31 + by, Math.floor(t * 6 + hash(bx, by) * 6)) * 78
    at(x, y, Math.round(v) << 16 | Math.round(v * .9) << 8 | Math.min(255, Math.round(v * 1.18)))
  })
}

const noise: Draw = (at, grid, x0, y0, t) => {
  const tick = Math.floor(t * 20)
  each(grid, x0, y0, (c, x, y, i) => {
    if (!c || c === 2 && hash(i, tick) < .5) return
    const v = hash(i * 3 + 1, tick)
    at(x, y, v < .45 ? 0x08080a : v < .8 ? 0x8a8a8a : 0xf2f2f2)
  })
}

const tear: Draw = (at, grid, x0, y0, t) => {
  const tick = Math.floor(t * 12)
  for (let j = 0; j < SIZE; j++) {
    const row = grid.subarray(j * SIZE, j * SIZE + SIZE), lo = row.findIndex(Boolean), hi = row.lastIndexOf(1) > row.lastIndexOf(2) ? row.lastIndexOf(1) : row.lastIndexOf(2), band = (y0 + j) / 2 | 0, k = hash(band, tick)
    if (lo < 0) continue
    const half = (hi - lo) / 2 * (k < .2 ? 1.8 : k < .5 ? .5 : 1), mid = x0 + (lo + hi) / 2 + Math.round((hash(band + 50, tick) - .5) * 6), a = Math.round(mid - half), b = Math.round(mid + half)
    for (let x = a; x <= b; x++) at(x, y0 + j, 0x030305)
    for (const d of [1, 2]) at(a - d, y0 + j, 0xff2050, .8 / d), at(b + d, y0 + j, 0x20e0ff, .8 / d)
  }
}

const smoke: Draw = (at, grid, x0, y0, t, ang) => {
  const tick = Math.floor(t * 8)
  each(grid, x0, y0, (c, x, y) => {
    if (c === 1) at(x, y, 0x07070c, .92)
    else if (c && (x + y + tick) % 2 === 0) at(x, y, 0x0b0b12, .55)
  })
  if (t % 3.7 < .12) return
  for (const s of [-1, 1]) {
    const ex = x0 + R + Math.round(Math.cos(ang) * 6 - Math.sin(ang) * 4 * s), ey = y0 + R + Math.round(Math.sin(ang) * 6 + Math.cos(ang) * 4 * s)
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) at(ex + dx, ey + dy, 0xffffff)
  }
}

const mosh: Draw = (at, grid, x0, y0, t, _, under) => {
  const B = 6, tick = Math.floor(t * 4)
  each(grid, x0, y0, (c, x, y, i) => {
    if (!c) return
    const bx = i % SIZE / B | 0, by = (i / SIZE | 0) / B | 0, h = hash(bx * 17 + by, tick)
    at(x, y, under(x + Math.round((hash(bx, by * 13 + tick) - .5) * 36), y + Math.round((hash(bx + 5, by * 7 + tick) - .5) * 24)))
    if (h < .5) at(x, y, h < .3 ? 0xff2bd6 : 0x2bff9a, .25)
    if (i % SIZE % B === 0 || (i / SIZE | 0) % B === 0) at(x, y, 0, .25)
  })
}

export const LOOKS: Look[] = [
  ['Glitch mass', 'The glitch look with no body: a black mass that keeps changing shape, with slices that jump, red and cyan fringes, static and stray lines.', glitch, true],
  ['Censored', 'A patch of big flickering blocks, like something the screen refuses to show.', censor, true],
  ['Static', 'A ragged cloud of television static. It has no shadow, as if it were not really there.', noise, false],
  ['Tear', 'A rip in the screen: black scan lines of uneven length that jitter, with red and cyan ends.', tear, false],
  ['Smoke', 'A formless dark smoke. Two white eyes are all that can be made out, and they blink.', smoke, true],
  ['Scramble', 'The pond itself breaks where it passes: blocks of the picture land in the wrong place, some tinted.', mosh, false],
]
