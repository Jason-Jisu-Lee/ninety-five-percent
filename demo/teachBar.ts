import type { Ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { blood } from '../ui/blood/blood'
import { badge } from '../ui/parts/badge'
import { sweep } from '../ui/parts/disc'
import { dot } from '../ui/parts/dot'
import { box, panel } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { tiny } from '../ui/text/tiny'

const X = 90, TY = 304, BY = 318, LB = 130, ON = 'Instinct', TABS = ['Prey', 'Anatomy', ON], ITEMS: [string, number][] = [['Ambush', 100], ['Chain Dart', 120], ['Quick Target', 150], ['Wing Clip', 150], ['Refuel', 175], ['Double Bite', 225]]
const BODY = Math.max(TABS.reduce((x, n) => x + width(n) + 11, X) + 35 - X, ITEMS.length * 28 + 8)
export const SLOT = [X + BODY + 12, BY + 6]

export function shop(g: Ctx, part: number, edge: string, dx: number) {
  const [x, y] = [SLOT[0] + dx, SLOT[1]]
  blood(g, LB, false, false)
  TABS.reduce((x, n) => (box(g, x, TY, width(n) + 10, 15, n === ON ? UI.gold : UI.line, UI.panel), text(g, n, x + 5, TY + 11, n === ON ? UI.gold : UI.dim), x + width(n) + 11), X)
  panel(g, X, BY, BODY, 48, UI.border, UI.night)
  ITEMS.forEach(([n, c], j) => {
    const sx = X + 9 + j * 28, ok = c <= LB
    box(g, sx, BY + 4, 17, 17, ok ? UI.border : UI.line, UI.panel)
    g.globalAlpha = ok ? 1 : .4
    badge(g, n, sx + 2, BY + 6)
    g.globalAlpha = 1
    text(g, String(c), sx + 9, BY + 33, ok ? UI.text : UI.dim, 'c')
    dot(g, sx + 14, BY + 3)
  })
  panel(g, X + BODY + 6, BY, 29, 48, UI.border, UI.night)
  box(g, x, y, 17, 17, edge, UI.panel)
  g.globalAlpha = part ? .45 : 1
  badge(g, 'Clamp', x + 2, y + 2)
  g.globalAlpha = 1
  if (part) sweep(g, x + 8, y + 8, 7, 1, UI.text, 1 - part, false)
  tiny(g, '1', x + 7, y + 21, part ? UI.dim : UI.text)
}
