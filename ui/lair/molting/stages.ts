import { clamp } from '../../../core/math/clamp'
import { ctx, mk, type Ctx } from '../../../core/screen/canvas'
import { BASE, BRIGHT, DULL, PALE, TAN, mix } from './ink'
import { wing } from './wing'

export const COUNT = 20, FW = 33, FH = 38
const N = 64, TOP = 7, ORDER = [6, 7, 5, 8, 4, 9, 3, 10, 2, 11, 1, 0], GHOST = '#cfe6e4'
const BODY = ['.ehe.', 'fehfe', 'eehee', '.LhL.', 'LLLtt', 'Ltttt', 'ttttt', 'ttttD', 'ttDDD', '.DDD.', '.Laa.', '.Laa.', ...[...'baabaabaabaaapp'].map(c => `..${c}..`)]
const ramp = (i: number, a: number, b: number) => clamp((i - a) / (b - a))
const step = (i: number, a: number, b: number, n: number) => Math.round(n * ramp(i, a, b))
const ease = (x: number) => x * x * (3 - 2 * x)
const made: HTMLCanvasElement[][] = []

function skin(open: number, one: number, two: number) {
  return BODY.map((row, r) => {
    const k = ORDER.indexOf(r), d = k < 0 ? 0 : k < two ? 2 : k < one ? 1 : 0, c = k >= 0 && k < open ? '.' : row[2]
    return '.'.repeat(2 - d) + row.slice(0, 2) + '.'.repeat(d) + c + '.'.repeat(d) + row.slice(3) + '.'.repeat(2 - d)
  })
}

function rows(g: Ctx, grid: string[], ink: Record<string, string>, x: number, y: number) {
  grid.forEach((r, j) => [...r].forEach((ch, i) => {
    if (ch === '.') return
    g.fillStyle = ink[ch]
    g.fillRect(x + i, y + j, 1, 1)
  }))
}

function dots(g: Ctx, px: ReturnType<typeof wing>, ink: Record<string, string>, y: number) {
  for (const [x, dy, role] of px) {
    if ((BODY[dy]?.[x - 14] ?? '.') > '.') continue
    g.fillStyle = ink[role]
    g.fillRect(x, y + dy, 1, 1)
  }
}

function paint(i: number) {
  const g = ctx(mk(FW, FH)), top = TOP - step(i, 32, 46, 7), back = TOP + step(i, 46, 56, 4), tan = ramp(i, 24, 40)
  const old = tan ? mix(DULL, TAN, tan) : mix(BASE, DULL, ramp(i, 3, 20)), fold = ramp(i, 0, 18), shrink = ramp(i, 17, 30)
  rows(g, BODY, mix(BRIGHT, BRIGHT, 0), 14, top)
  g.globalAlpha = 1 - ramp(i, 45, 58)
  if (shrink < 1) dots(g, wing(1 - .9 * shrink, fold, (1 - .3 * fold) * (1 - .6 * shrink)), old, back)
  rows(g, skin(step(i, 14, 24, 12), step(i, 24, 29, 12), step(i, 29, 34, 12)), old, 12, back)
  g.globalAlpha = 1
  if (i >= 31) dots(g, wing(.1 + .9 * ease(ramp(i, 31, 63)), 1 - ramp(i, 43, 63), .45 + .55 * ease(ramp(i, 37, 63))), mix(PALE, BRIGHT, ramp(i, 43, 63)), top)
  const p = ctx(mk(FW, FH))
  p.drawImage(g.canvas, 0, 0)
  p.globalCompositeOperation = 'source-atop'
  p.fillStyle = GHOST
  p.fillRect(0, 0, FW, FH)
  return [g.canvas, p.canvas]
}

export const stage = (k: number) => made[k] ??= paint(Math.round(k * (N - 1) / (COUNT - 1)))
