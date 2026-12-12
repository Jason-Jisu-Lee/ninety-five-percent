import { ctx, mk, type Ctx } from '../core/screen/canvas'

type Look = { name: string; see(s: number): number }
type Px = number[]

export const HIT = 6, CYCLE = 44
const G = { I: [[-1, -1.5], [6, -0.4], [15, 0]], O: [[-2.5, -6], [5, -16], [15, 0]], teeth: [[0.3, 2.8], [0.55, 2.6], [0.78, 2.2]], shift: 0.11, rake: 0.9, open: 50, cross: 2 }
const TL = [[0.45, 0.35], [0.75, 0.8], [1, 1.05], [1, 1.12], [1, 1.12], [1, 0.35], [1, -1], [1, -1], [1, 0], [1, 0.07], [1, 0.35], [0.7, 0.45], [0.4, 0.35]]
const SIZE = 0.75, PX = (G.I[0][0] + G.O[0][0]) / 2
const SPARK = [
  [[0, -1, 1], [0, 0, 1], [1, -1, 1], [1, 0, 1], [-1, -2, 1], [2, -2, 1], [-1, 1, 1], [2, 1, 1]],
  [[-2, -3, 1], [3, -3, 1], [-2, 2, 1], [3, 2, 1], [3, -1, 1], [3, 0, 1]],
  [[-3, -4, 1], [4, -4, 1], [-3, 3, 1], [4, 3, 1], [5, -1, 0.6], [5, 0, 0.6]],
  [[-4, -5, 0.6], [5, -5, 0.6], [-4, 4, 0.6], [5, 4, 0.6]],
]
const LX = -Math.SQRT1_2, LY = -Math.SQRT1_2, N = 56, CX = Math.round(PX + (G.I[2][0] - PX) * SIZE - 3), RED = '#b8433f'
const ASH = ['#3a3b40', '#5c5e64', '#7a7c83', '#9a9ca3', '#bcbec4', '#dcdde1', '#ffffff'], LIT = '#8a8c92', GLOW = '#e8e8ea'
const fade = (age: number) => age < HIT ? (age + 1) / HIT : Math.max(0, 1 - Math.max(0, age - HIT - 3) / 4)
const ramp = (mouth: number, rest: number, reach: number) => (s: number) => mouth + (rest - mouth) * (1 - (1 - Math.min(1, s / reach)) ** 3)

export const LOOKS: Look[] = [
  { name: 'Now: 40% see-through', see: () => 0.4 },
  { name: '20% at the mouth, 50% from half', see: ramp(0.2, 0.5, 0.5) },
  { name: '20% at the mouth, 40% from half', see: ramp(0.2, 0.4, 0.5) },
  { name: '20% at the mouth, 50% from a third', see: ramp(0.2, 0.5, 1 / 3) },
]

const bz = (q: number[][], s: number) => { const u = 1 - s; return [u * u * q[0][0] + 2 * u * s * q[1][0] + s * s * q[2][0], u * u * q[0][1] + 2 * u * s * q[1][1] + s * s * q[2][1]] }
const inTri = (x: number, y: number, t: number[]) => {
  const d1 = (x - t[2]) * (t[1] - t[3]) - (t[0] - t[2]) * (y - t[3]), d2 = (x - t[4]) * (t[3] - t[5]) - (t[2] - t[4]) * (y - t[5]), d3 = (x - t[0]) * (t[5] - t[1]) - (t[4] - t[0]) * (y - t[1])
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))
}

function shape(sgn: number, deg: number, k: number) {
  const a = -deg * sgn * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), py = (G.I[0][1] + G.O[0][1]) / 2 * sgn * k
  const tf = (p: number[]) => { const x = (p[0] - PX) * k, y = p[1] * sgn * k - py; return [PX + x * ca - y * sa, py + x * sa + y * ca] }
  const I = G.I.map(tf), O = G.O.map(tf)
  const cv = (s: number) => { const i = bz(I, s), o = bz(O, s), h = Math.hypot(i[0] - o[0], i[1] - o[1]) || 1; return { s, i, x: (i[0] + o[0]) / 2, y: (i[1] + o[1]) / 2, h: Math.max(0.35 * k, h / 2), nx: (i[0] - o[0]) / h, ny: (i[1] - o[1]) / h } }
  const S = Array.from({ length: N }, (_, j) => cv(j / (N - 1)))
  const tris = G.teeth.map(([s0, ht]) => {
    const st = Math.min(0.95, s0 + (sgn < 0 ? G.shift : 0)), p = cv(Math.max(0, st - 0.05)), q = cv(Math.min(1, st + 0.05)), e = cv(st), o = cv(Math.min(1, st + G.rake * 0.07))
    return [p.i[0], p.i[1], q.i[0], q.i[1], o.i[0] + e.nx * ht * k, o.i[1] + e.ny * ht * k]
  })
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const p of S) [x0, y0, x1, y1] = [Math.min(x0, p.x), Math.min(y0, p.y), Math.max(x1, p.x), Math.max(y1, p.y)]
  const pad = k * 9, got = new Map<string, Px>()
  let glint = '', best = -9
  for (let y = Math.floor(y0 - pad); y <= Math.ceil(y1 + pad); y++) for (let x = Math.floor(x0 - pad); x <= Math.ceil(x1 + pad); x++) {
    const cx = x + 0.5, cy = y + 0.5
    let near = S[0], bd = Infinity
    for (const p of S) { const d = (cx - p.x) ** 2 + (cy - p.y) ** 2; if (d < bd) [bd, near] = [d, p] }
    const d = Math.sqrt(bd)
    if (d <= near.h + 0.05) {
      const lam = d > 0.01 ? ((cx - near.x) * LX + (cy - near.y) * LY) / d * Math.min(1, d / near.h) + 0.12 : 0.12
      got.set(x + ',' + y, [x, y, lam > 0.55 ? 5 : lam > 0.22 ? 4 : lam > -0.15 ? 3 : lam > -0.5 ? 2 : 1])
      if (near.s > 0.15 && near.s < 0.45 && lam > best) [best, glint] = [lam, x + ',' + y]
    } else if (tris.some(t => inTri(cx, cy, t))) got.set(x + ',' + y, [x, y, 8])
  }
  for (const t of tris) { const x = Math.floor(t[4]), y = Math.floor(t[5]); got.set(x + ',' + y, [x, y, 9]) }
  if (glint && k > 0.7) got.get(glint)![2] = 6
  const out = new Map<string, Px>()
  for (const [x, y] of got.values()) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const key = x + dx + ',' + (y + dy)
    if (got.has(key)) continue
    const o = out.get(key) ?? [x + dx, y + dy, 0, 0]
    o[2] += dx
    o[3] += dy
    out.set(key, o)
  }
  for (const [x, y, dx, dy] of out.values()) got.set(x + ',' + y, [x, y, (dx * LX + dy * LY) / (Math.hypot(dx, dy) || 1) > 0.3 ? 7 : 0])
  return [...got.values()].map(([x, y, t]) => {
    let near = S[0], bd = Infinity
    for (const p of S) { const d = (x + 0.5 - p.x) ** 2 + (y + 0.5 - p.y) ** 2; if (d < bd) [bd, near] = [d, p] }
    return [x, y, t, near.s]
  })
}

const pose = (k: number, f: number) => [...new Map([...shape(1, f < 0 ? -G.cross : f * G.open, k * SIZE), ...shape(-1, f < 0 ? -G.cross : f * G.open, k * SIZE)].map(p => [p[0] + ',' + p[1], p])).values()]
const body = (list: Px[], skip: Set<string>) => list.filter(p => p[2] > 0 && p[2] < 7 && !skip.has(p[0] + ',' + p[1]))
const FRAMES = TL.map(([k, f], age) => {
  const px = pose(k, f)
  if (age !== HIT - 1) return { px, ghost: [] as Px[][] }
  const on = new Set(px.map(p => p[0] + ',' + p[1])), mid = body(pose(1, 0.75), on), far = body(pose(1, 1.12), on)
  return { px, ghost: [mid, far.filter(p => !mid.some(q => q[0] === p[0] && q[1] === p[1]))] }
})
const all = FRAMES.flatMap(f => [...f.px, ...f.ghost.flat()]), X0 = Math.min(...all.map(p => p[0]), CX - 5), Y0 = Math.min(...all.map(p => p[1]), -6)
const BW = Math.max(...all.map(p => p[0]), CX + 6) - X0 + 1, BH = Math.max(...all.map(p => p[1]), 5) - Y0 + 1

const BAKED = LOOKS.map(look => FRAMES.map((fr, age) => {
  const g = ctx(mk(BW, BH)), op = (s: number) => 1 - look.see(s), dot = (x: number, y: number, c: string, a: number) => (g.globalAlpha = a, g.fillStyle = c, g.fillRect(x - X0, y - Y0, 1, 1))
  fr.ghost.forEach((list, j) => list.forEach(([x, y, , s]) => dot(x, y, ASH[4], (j ? 0.18 : 0.4) * op(s))))
  for (const [x, y, t, s] of fr.px) dot(x, y, t === 0 ? ASH[0] : t === 7 ? LIT : t === 8 ? ASH[4] : t === 9 ? RED : ASH[t], op(s))
  for (const [x, y, a] of SPARK[age - HIT] ?? []) dot(CX + x, y, GLOW, a * op(1))
  return g.canvas
}))

export function jaws(g: Ctx, i: number, age: number, x: number, y: number) {
  const c = BAKED[i][age]
  if (!c) return
  g.globalAlpha = fade(age)
  g.drawImage(c, x + X0, y + Y0)
  g.globalAlpha = 1
}
