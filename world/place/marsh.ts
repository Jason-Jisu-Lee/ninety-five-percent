import { vnoise } from '../../core/math/noise'
import { rng } from '../../core/math/rng'
import { HUD } from '../../data/game/map'
import { H, W } from '../../data/look/screen'
import { MARSH } from '../../data/place/looks'
import { mud, puddle } from './cover'
import { afloat, CH, CW, edge, fine, mats, ovals, tufts } from './isles'
import { kit } from './kit'
import { tidy } from './land'
import { STONE } from './rocks'

const BEDS = 7
const LAND = [{ x: 120, y: 170, rx: 200, ry: 190 }, { x: 580, y: 200, rx: 130, ry: 160 }, { x: 380, y: 40, rx: 70, ry: 40 }]
const FLATS = [{ x: 176, y: 112, rx: 72, ry: 38 }, { x: 110, y: 264, rx: 46, ry: 24 }, { x: 572, y: 240, rx: 56, ry: 40 }, { x: 250, y: 286, rx: 26, ry: 15 }, { x: 520, y: 96, rx: 30, ry: 18 }]
const WEEDS = [{ x: 400, y: 230, rx: 40, ry: 40 }]

export function marsh(seed: number) {
  const K = kit(seed, MARSH, .55), { R } = K, Q = rng(seed + 77), s = seed % 997
  const cell = ovals(LAND, s), land = fine(cell)
  K.lay(land, fine(tidy((i, j) => vnoise(i / 5, j / 5, s + 9) > .66 && !cell(i, j), CW, CH)), fine(tidy((i, j) => vnoise(i / 9, j / 7, s + 4) > .56, CW, CH)), 1, 4)
  K.queue(-2, () => mud(K.b, fine(ovals(FLATS, s + 6, 3)), K.L))
  for (const m of FLATS) {
    const big = m.rx > 40, pools = Array.from({ length: big ? 1 + (Q() * 3 | 0) : +(Q() < .6) }, () => {
      const rx = Math.round(4 + Q() * (big ? 13 : 5)), ry = Math.round(3 + Q() * (big ? 4 : 1))
      return [Math.round(m.x + (Q() - .5) * m.rx * .9), Math.round(m.y + (Q() - .5) * m.ry * .8), rx, ry, Q() < .6 ? 1 : 0, Q() < .5 ? 1 : -1]
    })
    K.queue(-1.5, () => pools.forEach(([x, y, rx, ry, twin, side]) => {
      puddle(K.b, x, y, rx, ry, K.L)
      if (twin) puddle(K.b, x + side * Math.round(rx * .8), y + Math.round(ry * .5), Math.max(3, rx >> 1), Math.max(2, ry - 1), K.L)
    }))
    pools.forEach(([x, y, rx, ry, , side]) => K.sprite(STONE[Q() < .4 ? 1 : 2], x - side * (rx + 2), y - ry + (Q() * ry | 0), Q() < .5, K.k, 1))
    for (let i = 0, n = Math.round(m.rx / 18 + Q() * 2); i < n; i++) K.sprite(STONE[2], Math.round(m.x + (Q() - .5) * m.rx * 1.3), Math.round(m.y + (Q() - .5) * m.ry * 1.2), Q() < .5, K.k, 1)
    for (let i = 0; i < (big ? 3 : 1); i++) {
      const a = Q() * 6.283, x = Math.round(m.x + Math.cos(a) * m.rx * .95), y = Math.round(m.y + Math.sin(a) * m.ry * .95)
      if (K.dry(x, y, 7)) K.tuft(x, y)
    }
    K.zone('mud', m.x, m.y, m.rx * .7, m.ry * .7)
  }
  mats(K, WEEDS, land, s)
  LAND.forEach((o, i) => {
    const x = Math.round(Math.min(W - 30, Math.max(30, o.x))), y = Math.round(Math.min(H - 30, Math.max(30, o.y)))
    tufts(K, o, o.rx / 6, (tx, ty) => FLATS.every(m => Math.hypot(m.x - tx, (m.y - ty) * 1.3) > m.rx))
    if (i < 2) K.stones(x, y + Math.round(o.ry * .3), 3)
    for (const dx of [0, -19, 23, -41].slice(0, i < 2 ? 4 : 3)) if (K.dry(x + dx, y, 4)) {
      const shore = edge(K, x + dx, y)
      if (shore < H - 12) K.reeds(x + dx, shore - 4 - (Q() * 3 | 0), 1)
    }
  })
  afloat(K, 4, 40).forEach(([x, y], i) => K.pads(x, y, 5 + (R() * 3 | 0), i % 2 === 0))
  const beds: number[][] = []
  for (let n = 0; n < 900 && beds.length < BEDS; n++) {
    const x = 30 + Q() * (W - 60), y = 40 + Q() * (H - 80)
    if (K.dry(x, y, 14) && FLATS.every(m => Math.hypot(m.x - x, (m.y - y) * 1.3) > m.rx + 12) && beds.every(([bx, by]) => Math.hypot(bx - x, by - y) > 64) && !HUD.some(([l, t, r, d]) => x >= l - 20 && x < r + 20 && y >= t - 20 && y < d + 20)) beds.push([Math.round(x), Math.round(y)])
  }
  beds.forEach(([x, y], i) => K.blooms(x, y, 4, [[1, 3, 0, 2], [2, 1, 5, 3], [0, 5, 1, 3]][i % 3]))
  K.zone('open', 420, H / 2, 60, 40)
  return K.done()
}
