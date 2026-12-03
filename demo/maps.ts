import { vnoise } from '../core/math/noise'
import { rng } from '../core/math/rng'
import { HUD } from '../data/game/map'
import { H, W } from '../data/look/screen'
import { MARSH, type Look } from '../data/place/looks'
import { mud, puddle } from '../world/place/cover'
import { afloat, CH, CW, edge, fine, mats, ovals, tufts } from '../world/place/isles'
import { kit } from '../world/place/kit'
import { tidy } from '../world/place/land'
import { STONE } from '../world/place/rocks'

type Oval = { x: number; y: number; rx: number; ry: number }
type Plan = { name: string; about: string; look: Look; land: Oval[]; flats: Oval[]; weeds: Oval[]; beds: number; floats: number; seed: number }

const LUSH: Look = {
  ...MARSH,
  water: ['#16354a', '#1f4c66', '#2b6684', '#3f86a0', '#cfe8e4'],
  grass: ['#2c5a2e', '#3f7c38', '#5c9c44', '#a6cc5c'],
  earth: ['#3a2a20', '#5e4430', '#87663f', '#b08f5c'],
  pad: ['#1f5236', '#2f7044', '#4f9450', '#94c460'],
  reed: ['#335024', '#557a30', '#8ea640', '#e0d070'],
}

const DUSK: Look = {
  ...MARSH,
  water: ['#18202e', '#202b3e', '#2a3850', '#3a4c68', '#c6cde0'],
  grass: ['#26333a', '#30454c', '#3f5a5e', '#6e8c88'],
  earth: ['#221c26', '#3a2e3c', '#5a4654', '#86687a'],
  pad: ['#203840', '#2a4c54', '#3e6668', '#6e9c94'],
  reed: ['#263238', '#36484e', '#52686a', '#e8a294'],
  stone: ['#2a2e3a', '#444a5a', '#6a7082', '#a4a8b8'],
  wood: ['#221a20', '#3a2c34', '#58424a', '#7c6066'],
  weed: ['#30505a', '#46686e', '#6a8c8a'],
  tints: { ...MARSH.tints, w: '#f2d6cc', x: '#c8a8a8', p: '#f0928c', q: '#c0646a', y: '#f4b47c', o: '#d8845a', v: '#b48cc8', u: '#7a5c96', l: '#8cb0dc', r: '#e0605a' },
}

const MUD: Look = {
  ...MARSH,
  grass: ['#4a5226', '#66702e', '#878e3a', '#c4bc56'],
  earth: ['#30241c', '#54402e', '#7c603e', '#a6885a'],
}

export const PLANS: Plan[] = [
  {
    name: 'Meadow banks', seed: 21, look: LUSH, beds: 9, floats: 5,
    about: 'Lush greens, after RippleLoop. Two wide meadows and an island, one winding channel through the middle',
    land: [{ x: 90, y: 70, rx: 230, ry: 110 }, { x: 560, y: 300, rx: 240, ry: 120 }, { x: 340, y: 176, rx: 58, ry: 34 }, { x: 40, y: 320, rx: 90, ry: 60 }],
    flats: [{ x: 120, y: 120, rx: 40, ry: 26 }, { x: 520, y: 270, rx: 42, ry: 26 }],
    weeds: [{ x: 470, y: 90, rx: 50, ry: 26 }],
  },
  {
    name: 'Dusk islands', seed: 33, look: DUSK, beds: 8, floats: 6,
    about: 'Few colors in big flat shapes, after Tower Wizard. Four large islands between slate channels',
    land: [{ x: 120, y: 90, rx: 150, ry: 92 }, { x: 520, y: 80, rx: 150, ry: 86 }, { x: 130, y: 300, rx: 160, ry: 84 }, { x: 520, y: 296, rx: 150, ry: 88 }, { x: 320, y: 186, rx: 46, ry: 26 }],
    flats: [{ x: 90, y: 300, rx: 46, ry: 28 }, { x: 560, y: 90, rx: 40, ry: 24 }],
    weeds: [{ x: 320, y: 70, rx: 40, ry: 22 }, { x: 330, y: 300, rx: 46, ry: 22 }],
  },
  {
    name: 'Mudflats', seed: 47, look: MUD, beds: 7, floats: 4,
    about: 'The Marsh colors now in the game, with wide mudflats for beetles and mantises to walk on. Water in pools and one channel',
    land: [{ x: 120, y: 170, rx: 200, ry: 190 }, { x: 580, y: 200, rx: 130, ry: 160 }, { x: 380, y: 40, rx: 70, ry: 40 }],
    flats: [{ x: 170, y: 110, rx: 64, ry: 36 }, { x: 120, y: 260, rx: 60, ry: 34 }, { x: 570, y: 240, rx: 50, ry: 34 }],
    weeds: [{ x: 400, y: 230, rx: 40, ry: 40 }],
  },
]

export function build(p: Plan) {
  const K = kit(p.seed, p.look, .55), { R } = K, Q = rng(p.seed + 77), s = p.seed % 997
  const cell = ovals(p.land, s), land = fine(cell)
  K.lay(land, fine(tidy((i, j) => vnoise(i / 5, j / 5, s + 9) > .66 && !cell(i, j), CW, CH)), fine(tidy((i, j) => vnoise(i / 9, j / 7, s + 4) > .56, CW, CH)), 1, 4)
  K.queue(-2, () => mud(K.b, fine(ovals(p.flats, s + 6, 3)), K.L))
  for (const m of p.flats) {
    const px = Math.round(m.x + (Q() - .5) * m.rx * .6), py = Math.round(m.y + (Q() - .5) * m.ry * .5)
    K.queue(-1.5, () => [[0, 0, 12, 5], [16, 7, 6, 3], [-12, 8, 4, 2]].forEach(([dx, dy, rx, ry]) => puddle(K.b, px + dx, py + dy, rx, ry, K.L)))
    for (let i = 0; i < 4; i++) K.sprite(STONE[2], Math.round(m.x + (Q() - .5) * m.rx), Math.round(m.y + (Q() - .5) * m.ry * .9), Q() < .5, K.k, 1)
    K.zone('mud', m.x, m.y, m.rx * .7, m.ry * .7)
  }
  mats(K, p.weeds, land, s)
  p.land.forEach((o, i) => {
    const x = Math.round(Math.min(W - 30, Math.max(30, o.x))), y = Math.round(Math.min(H - 30, Math.max(30, o.y)))
    tufts(K, o, o.rx / 6, (tx, ty) => p.flats.every(m => Math.hypot(m.x - tx, (m.y - ty) * 1.3) > m.rx))
    if (i < 2) K.stones(x, y + Math.round(o.ry * .3), 3)
    const wade = edge(K, x, y)
    if (wade < H - 10) K.reeds(x, wade + 6, i < 2 ? 6 : 3)
  })
  afloat(K, p.floats, 40).forEach(([x, y], i) => i === 1 ? K.snag(x, y + 8) : i === 3 ? K.log(x - 20, y, 44, K.pick([4, -5])) : K.pads(x, y, 5 + (R() * 3 | 0), i % 2 === 0))
  const beds: number[][] = []
  for (let n = 0; n < 900 && beds.length < p.beds; n++) {
    const x = 30 + Q() * (W - 60), y = 40 + Q() * (H - 80)
    if (K.dry(x, y, 14) && p.flats.every(m => Math.hypot(m.x - x, (m.y - y) * 1.3) > m.rx + 12) && beds.every(([bx, by]) => Math.hypot(bx - x, by - y) > 64) && !HUD.some(([l, t, r, d]) => x >= l - 20 && x < r + 20 && y >= t - 20 && y < d + 20)) beds.push([Math.round(x), Math.round(y)])
  }
  beds.forEach(([x, y], i) => K.blooms(x, y, 4, [[1, 3, 0, 2], [2, 1, 5, 3], [0, 5, 1, 3]][i % 3]))
  let dry = 0
  for (let i = 0; i < land.length; i++) dry += land[i]
  return { place: K.done(), ground: Math.round(dry / land.length * 100) }
}
