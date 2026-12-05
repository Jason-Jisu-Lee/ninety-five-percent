import { dither } from '../../core/draw/dither'
import { exact, rgb, type Ctx } from '../../core/screen/canvas'
import { FOREST as C } from '../../data/look/palette'
import { PREY } from '../../data/enemies/enemies'
import { MOVES, SWING } from '../../data/enemies/moves'
import { blow } from './blow'
import type { Prey } from './prey'
import { SHAPES } from './shapes'
import { INK } from './strokes'

export type Bug = { shape: string; len: number; wide: number; wing: number; chord: number; beat: number; body: string; band: string; eye: string; tint: string; rim: string }
type Pose = { x: number; y: number; h: number; ang: number; flash: number; seed: number; wings: boolean; gold?: boolean; swing?: number; side?: number }

const gilded: Record<string, string> = {}
const gilt = (col: string) => gilded[col] ??= rgb(col).reduce((a, b) => a + b) < 300 ? C.husk : C.yellow

export const cells = (p: Prey) => PREY[p.kind].power ? PREY[p.kind].len : Math.max(1, Math.ceil(PREY[p.kind].len * p.hp / PREY[p.kind].hp))
export const reach = (p: Prey) => PREY[p.kind].power && MOVES[PREY[p.kind].shape]?.front || cells(p) / 2
export const under = (p: Prey) => MOVES[PREY[p.kind].shape]?.attack === 'lift' && (p.swing ?? 1) < SWING.hit

const dots = new Map<number, string>(), hues = new Map<string, number[]>()

function flush(g: Ctx) {
  for (const [at, col] of dots) hues.get(col)?.push(at) ?? hues.set(col, [at])
  for (const [col, list] of hues) {
    g.fillStyle = col
    for (const at of list) g.fillRect((at >> 14) - 4096, (at & 16383) - 4096, 1, 1)
  }
  dots.clear()
  hues.clear()
}

function plot(g: Ctx, p: Pose, shadow: boolean, batch: boolean) {
  const c = Math.cos(p.ang), s = Math.sin(p.ang), x0 = p.x + (shadow ? p.h * .45 : 0), y0 = p.y - (shadow ? 0 : p.h * .7)
  return (along: number, across: number, col: string, thin = false, up = 0) => {
    const x = Math.round(x0 + c * along - s * across), y = Math.round(y0 + s * along + c * across - up), fill = shadow ? C.deep : p.flash > 0 ? C.white : p.gold && !thin ? gilt(col) : col
    if (shadow && !dither(x, y, thin ? .25 : .5)) return
    if (batch && x > -4096 && x < 4096 && y > -4096 && y < 4096) return void dots.set(x + 4096 << 14 | y + 4096, fill)
    g.fillStyle = fill
    g.fillRect(x, y, 1, 1)
  }
}

function drawBug(g: Ctx, k: Bug, p: Pose, n: number, t: number, shadow: boolean, batch: boolean) {
  const dot = plot(g, p, shadow, batch), edge = (k.wide - 1) / 2, make = SHAPES[k.shape], m = MOVES[k.shape]
  const fold = p.h < 6 ? .45 : m?.soft ? .725 + .275 * Math.sin((t * k.beat + p.seed) * 6.283) : (t * k.beat + p.seed * 7) % 1 >= .5 ? .45 : 1
  if (make) {
    const b = m && (p.swing ?? 1) < 1 ? blow(m.attack, m.curl, p.swing!) : null
    const pen = b ? (a: number, c: number, col: string, thin?: boolean) => {
      const up = shadow ? 0 : b.lift * .7 + (a > SWING.horn ? b.horn * Math.min(1, (a - SWING.horn) / 5) : 0)
      if (a < m.waist) [a, c] = [m.waist + (a - m.waist) * b.tuck, c * (.7 + .3 * Math.min(1, Math.abs(b.tuck)))]
      dot(a - b.d, c, col, thin, up)
    } : n < k.len ? (a: number, c: number, col: string, thin?: boolean) => a >= k.len / 2 - n && dot(a - (k.len - n) / 2, c, col, thin) : dot
    make(pen, !p.wings ? 0 : p.h < 6 ? .3 : fold, t + p.seed * 9, b?.w, m?.walk && p.h < 6 ? Math.sin((p.x + p.y) * 1.5) : 0, p.side)
    if (b && m.curl && b.tuck < -.7) for (const j of [1, 2]) dot(m.waist - (m.rear + m.waist) * b.tuck + j - b.d, 0, j > 1 ? C.white : INK)
    return
  }
  if (p.wings) for (const side of [-1, 1]) for (let i = 1; i <= k.wing; i += .5) {
    const span = Math.max(1, k.chord * (1 - (i - 1) / k.wing))
    for (let j = 0; j < span; j += .5) dot(n / 2 - 1 - j - (k.chord > 1 ? 0 : i * .4), side * (edge + i * fold), k.rim && (i > k.wing - 1 || j > span - 1) ? k.rim : k.tint, true)
  }
  for (let i = 0; i < n; i += .5) for (let w = -edge; w <= edge; w += .5)
    if (k.wide < 3 || i >= 1 && i < n - 1 || Math.abs(w) < edge) dot(i - n / 2, w, i >= n - 1 ? k.eye : k.band && i & 1 ? k.band : k.body)
}

export function drawPrey(g: Ctx, p: Prey, t: number, shadow = false) {
  const batch = exact(g)
  drawBug(g, PREY[p.kind], p, cells(p), t, shadow, batch)
  if (batch) flush(g)
  if (!p.gold || shadow) return
  const k = (t * 2 + p.seed * 9) % 2 | 0, r = PREY[p.kind].len / 2 + 3
  g.fillStyle = C.white
  for (const [dx, dy] of k ? [[-r, -2], [r - 1, 3]] : [[r, -3], [-r + 1, 2]]) g.fillRect(Math.round(p.x + dx), Math.round(p.y - p.h * .7 + dy), 1, 1)
}
