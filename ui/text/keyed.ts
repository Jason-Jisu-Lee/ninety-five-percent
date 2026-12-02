import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text, width } from './text'

const KEYS: [RegExp, string][] = [[/(?<=\()additive(?=\))/g, 'Added, not multiplied, to the total number before calculation'], [/(?<=\()flat(?=\))/g, 'Added after every percentage. Never raised by other upgrades'], [/\bLB\b/g, 'Lifeblood']]

export const keys = (line: string) => KEYS.flatMap(([find, help]) => [...line.matchAll(find)].map(m => [width(line.slice(0, m.index)) + 1, width(m[0]), m[0], help] as const))
export const area = (at: number, w: number, x: number, y: number) => [x + at - 2, y - 9, w + 4, 12]

export function keyed(g: Ctx, line: string, x: number, y: number, col: string, mx = -1, my = -1) {
  text(g, line, x, y, col)
  for (const [at, w, word] of keys(line)) {
    const [bx, by, bw, bh] = area(at, w, x, y)
    text(g, word, x + at, y, mx >= bx && mx < bx + bw && my >= by && my < by + bh ? UI.text : UI.gold)
  }
}
