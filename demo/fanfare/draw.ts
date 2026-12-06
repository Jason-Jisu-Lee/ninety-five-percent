import type { Ctx } from '../../core/screen/canvas'
import { BADGES, INK } from '../../data/look/badges'
import TABS from '../../data/lair/list.json'
import { text, width } from '../../ui/text/text'

const item = TABS.flatMap(t => t.items).find(it => it.name === 'Dragonfly')!
export const NAME = item.name, LINES = item.text.split('. ')

export const clamp = (x: number) => Math.max(0, Math.min(1, x))
export const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const out = (x: number) => 1 - (1 - x) ** 3
export const back = (x: number) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2

export function icon(g: Ctx, x: number, y: number, k: number, flat = '') {
  BADGES[NAME].forEach((row, j) => [...row].forEach((ch, i) => {
    if (!INK[ch]) return
    g.fillStyle = flat || INK[ch]
    g.fillRect(x + i * k, y + j * k, k, k)
  }))
}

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

export function spaced(g: Ctx, str: string, cx: number, y: number, col: string, k: number, gap: number) {
  const ws = [...str].map(ch => width(ch) * k), total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1)
  let x = Math.round(cx - total / 2)
  ;[...str].forEach((ch, i) => {
    text(g, ch, x, y, col, undefined, undefined, k)
    x += ws[i] + gap
  })
}
