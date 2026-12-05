import { hash } from '../../core/math/noise'
import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { H, W } from '../../data/look/screen'
import type { Look } from '../../data/place/looks'
import { dark, leafy } from './leafy'

const BUSH = [[[.34, .42, .3], [.68, .4, .27], [.5, .64, .3]], [[.4, .5, .36], [.66, .52, .3]], [[.5, .5, .42]], [[.3, .5, .28], [.55, .4, .3], [.74, .58, .26], [.48, .68, .26]]]

export function decor(g: Ctx, L: Look, wet: (x: number, y: number) => boolean) {
  const DARK = L.shade[0]
  const dry = (x: number, y: number, r: number) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([dx, dy]) => x + dx > 2 && x + dx < W - 2 && y + dy > 2 && y + dy < H - 2 && !wet(x + dx, y + dy))
  const spot = (x: number, y: number, r: number) => {
    for (let d = 0; d < 60; d += 4) for (let a = 0; a < 6.3; a += .8) {
      const px = Math.round(x + Math.cos(a) * d), py = Math.round(y + Math.sin(a) * d)
      if (dry(px, py, r)) return [px, py]
    }
    return [x, y]
  }
  const put = (c: HTMLCanvasElement, x: number, y: number, drop = 3) => {
    g.globalAlpha = .4
    g.drawImage(dark(c, DARK), Math.round(x - c.width / 2) + drop, Math.round(y - c.height / 2) + drop + 1)
    g.globalAlpha = 1
    g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2))
  }
  return {
    bush(x: number, y: number, size: number, seed: number, flowers = false) {
      const [px, py] = spot(x, y, size * .3), c = leafy(size, BUSH[seed % BUSH.length], size > 44 ? 7 : 5, seed, L.leaf)
      if (flowers) {
        const b = ctx(c), data = b.getImageData(0, 0, size, size).data
        for (let i = 0, n = 0; i < 400 && n < size / 5; i++) {
          const bx = 4 + Math.floor(hash(i, seed, 1) * (size - 8)), by = 4 + Math.floor(hash(i, seed, 2) * (size - 8))
          if (!data[(by * size + bx) * 4 + 3] || !data[((by + 2) * size + bx + 2) * 4 + 3]) continue
          b.fillStyle = n % 3 ? L.tints.p : L.tints.w
          b.fillRect(bx, by, 2, 2)
          b.fillStyle = L.tints.q
          b.fillRect(bx + 1, by + 1, 1, 1)
          n++
        }
      }
      put(c, px, py)
    },
    boulder(x: number, y: number, rx: number, ry: number, seed: number, moss = .5) {
      const [px, py] = spot(x, y, rx * .7), c = mk(rx * 2 + 2, ry * 2 + 2), b = ctx(c)
      for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
        const dx = i / rx, dy = j / ry, d = dx * dx + dy * dy + (hash(Math.round(Math.atan2(j, i) * 3), seed, 3) - .5) * .16
        if (d > 1) continue
        b.fillStyle = L.stone[Math.min(3, Math.max(0, Math.round(2.4 - 1.5 * (dx * .5 + dy * .9) - 1.2 * Math.max(0, d - .6) / .4 + (hash(i >> 1, j >> 1, seed) - .5) * .5)))]
        b.fillRect(i + rx + 1, j + ry + 1, 1, 1)
      }
      put(c, px, py)
      if (moss) put(leafy(rx * 2 + 2, [[.5, .5, .62]], 4, seed, L.leaf, (dx, dy) => dx * .8 + dy * 1.4 < -.3 + moss * .5 + (hash(Math.round(dx * 9), Math.round(dy * 9), seed) - .5) * .25 && Math.abs(dy) < ry / rx * .5), px, py - 1, 0)
      return [px, py]
    },
    fern(x: number, y: number, seed: number, big = 1) {
      const [px, py] = spot(x, y, 3)
      for (let i = 0; i < 9; i++) {
        const a = i * .7 + hash(i, seed, 2), long = (7 + hash(i, seed, 5) * 5) * big, c = Math.cos(a), s = Math.sin(a) * .7
        for (let d = 1; d <= long; d++) {
          const fx = Math.round(px + c * d), fy = Math.round(py + s * d), w = d % 2 ? Math.max(0, Math.round(2.4 * big * (1 - d / long))) : 0
          g.fillStyle = L.leaf[1]
          g.fillRect(fx + 1, fy + 2, 1, 1)
          g.fillStyle = d > long * .6 ? L.leaf[3] : L.leaf[2]
          g.fillRect(fx, fy, 1, 1)
          for (let k = 1; k <= w; k++) for (const e of [-1, 1]) g.fillRect(Math.round(fx - s * k * e * 1.4), Math.round(fy + c * k * e), 1, 1)
        }
      }
    },
    caps(x: number, y: number, list: number[][]) {
      const [px, py] = spot(x, y, 4)
      for (const [dx, dy, r] of list) {
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + .5) {
          g.fillStyle = DARK
          g.globalAlpha = .4
          g.fillRect(Math.round(px + dx + i + 1), Math.round(py + dy + j + 2), 1, 1)
          g.globalAlpha = 1
          g.fillStyle = L.cap[i + j < -r * .5 ? 0 : i + j > r * .9 ? 2 : 1]
          g.fillRect(Math.round(px + dx + i), Math.round(py + dy + j), 1, 1)
        }
        g.fillStyle = L.tints.w
        g.fillRect(Math.round(px + dx - 1), Math.round(py + dy - 1), 1, 1)
      }
    },
  }
}
