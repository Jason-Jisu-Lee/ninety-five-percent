import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text, width } from './text'

export const KEY = 'additive', HELP = 'Added, not multiplied, to the total number before calculation'

export function keyAt(line: string) {
  const i = line.indexOf(`(${KEY})`)
  return i < 0 ? -1 : width(line.slice(0, i + 1)) + 1
}

export function keyed(g: Ctx, line: string, x: number, y: number, col: string, hot = false) {
  const at = keyAt(line)
  text(g, line, x, y, col)
  if (at >= 0) text(g, KEY, x + at, y, hot ? UI.text : UI.gold)
}
