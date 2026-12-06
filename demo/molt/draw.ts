import type { Ctx } from '../../core/screen/canvas'

export const span = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)))
export const out = (x: number) => 1 - (1 - x) ** 3
export const ease = (x: number) => x * x * (3 - 2 * x)

export function disc(g: Ctx, cx: number, cy: number, r: number, col: string) {
  g.fillStyle = col
  for (let y = -r; y <= r; y++) {
    const w = Math.round(Math.sqrt(Math.max(0, r * r - y * y)))
    g.fillRect(cx - w, cy + y, 2 * w + 1, 1)
  }
}

export function ring(g: Ctx, cx: number, cy: number, r: number, col: string) {
  g.fillStyle = col
  for (let d = -r; d <= r; d++) {
    const e = Math.round(Math.sqrt(Math.max(0, r * r - d * d)))
    for (const [x, y] of [[d, e], [d, -e], [e, d], [-e, d]]) g.fillRect(cx + x, cy + y, 1, 1)
  }
}
