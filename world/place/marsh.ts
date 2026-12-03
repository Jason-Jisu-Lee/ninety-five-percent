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
const FLATS = [{ x: 170, y: 110, rx: 64, ry: 36 }, { x: 120, y: 260, rx: 60, ry: 34 }, { x: 570, y: 240, rx: 50, ry: 34 }]
const WEEDS = [{ x: 400, y: 230, rx: 40, ry: 40 }]

export function marsh(seed: number) {
  const K = kit(seed, MARSH, .55), { R } = K, Q = rng(seed + 77), s = seed % 997
  const cell = ovals(LAND, s), land = fine(cell)
  K.lay(land, fine(tidy((i, j) => vnoise(i / 5, j / 5, s + 9) > .66 && !cell(i, j), CW, CH)), fine(tidy((i, j) => vnoise(i / 9, j / 7, s + 4) > .56, CW, CH)), 1, 4)
  K.queue(-2, () => mud(K.b, fine(ovals(FLATS, s + 6, 3)), K.L))
  for (const m of FLATS) {
    const px = Math.round(m.x + (Q() - .5) * m.rx * .6), py = Math.round(m.y + (Q() - .5) * m.ry * .5)
    K.queue(-1.5, () => [[0, 0, 12, 5], [16, 7, 6, 3], [-12, 8, 4, 2]].forEach(([dx, dy, rx, ry]) => puddle(K.b, px + dx, py + dy, rx, ry, K.L)))
    for (let i = 0; i < 4; i++) K.sprite(STONE[2], Math.round(m.x + (Q() - .5) * m.rx), Math.round(m.y + (Q() - .5) * m.ry * .9), Q() < .5, K.k, 1)
    K.zone('mud', m.x, m.y, m.rx * .7, m.ry * .7)
  }
  mats(K, WEEDS, land, s)
  LAND.forEach((o, i) => {
    const x = Math.round(Math.min(W - 30, Math.max(30, o.x))), y = Math.round(Math.min(H - 30, Math.max(30, o.y))), wade = edge(K, x, y)
    tufts(K, o, o.rx / 6, (tx, ty) => FLATS.every(m => Math.hypot(m.x - tx, (m.y - ty) * 1.3) > m.rx))
    if (i < 2) K.stones(x, y + Math.round(o.ry * .3), 3)
    if (wade < H - 10) K.reeds(x, wade + 6, i < 2 ? 6 : 3)
  })
  afloat(K, 4, 40).forEach(([x, y], i) => i === 1 ? K.snag(x, y + 8) : i === 3 ? K.log(x - 20, y, 44, K.pick([4, -5])) : K.pads(x, y, 5 + (R() * 3 | 0), i % 2 === 0))
  const beds: number[][] = []
  for (let n = 0; n < 900 && beds.length < BEDS; n++) {
    const x = 30 + Q() * (W - 60), y = 40 + Q() * (H - 80)
    if (K.dry(x, y, 14) && FLATS.every(m => Math.hypot(m.x - x, (m.y - y) * 1.3) > m.rx + 12) && beds.every(([bx, by]) => Math.hypot(bx - x, by - y) > 64) && !HUD.some(([l, t, r, d]) => x >= l - 20 && x < r + 20 && y >= t - 20 && y < d + 20)) beds.push([Math.round(x), Math.round(y)])
  }
  beds.forEach(([x, y], i) => K.blooms(x, y, 4, [[1, 3, 0, 2], [2, 1, 5, 3], [0, 5, 1, 3]][i % 3]))
  K.zone('open', 420, H / 2, 60, 40)
  return K.done()
}
