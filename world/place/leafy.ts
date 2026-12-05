import { hash } from '../../core/math/noise'
import { ctx, mk, rgb } from '../../core/screen/canvas'

export function leafy(size: number, lobes: number[][], clump: number, seed: number, cols: string[], keep?: (dx: number, dy: number) => boolean) {
  const c = mk(size, size), g = ctx(c), img = g.createImageData(size, size), tone = cols.map(rgb)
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
    img.data.set([...tone[Math.min(3, Math.max(0, Math.round(v + (bump - .5) * 1.5 + lit) - 1))], 255], (y * size + x) * 4)
  }
  g.putImageData(img, 0, 0)
  return c
}

export function dark(c: HTMLCanvasElement, col: string) {
  const s = mk(c.width, c.height), g = ctx(s)
  g.drawImage(c, 0, 0)
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = col
  g.fillRect(0, 0, s.width, s.height)
  return s
}
