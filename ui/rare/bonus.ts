import { boon } from '../../core/save/boon'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { RARE } from '../../data/game/rare'
import { UI } from '../../data/look/palette'
import { panel } from '../parts/panel'
import { text, width } from '../text/text'
import { tiny, tinyWidth } from '../text/tiny'

const TOP = 9, GAP = 6, HEAD = 'Rare prey slain: '

export function bonus() {
  let at = 0, wide = 0, hot = false
  return {
    hover: (x: number, y: number) => hot = wide > 0 && x >= at - 2 && x < at + wide + 2 && y >= TOP - 3 && y < TOP + 8,
    draw(g: Ctx, x: number) {
      const b = boon(), say = 'x' + b.toFixed(2)
      ;[at, wide] = [x, b > 1 ? tinyWidth(say) : 0]
      if (!wide) return 0
      tiny(g, say, x, TOP, UI.gold)
      return wide + GAP
    },
    tip(g: Ctx) {
      if (!hot || !wide) return
      const rows = RARE.kinds.map((k, i) => [k, save.slain[i] ?? 0] as const).filter(r => r[1]), head = HEAD + rows.reduce((n, r) => n + r[1], 0), w = width(head) + 10
      panel(g, at, TOP + 11, w, rows.length * 11 + 18, UI.faint, UI.panel)
      text(g, head, at + 5, TOP + 23, UI.text)
      rows.forEach(([k, n], i) => (text(g, k.name, at + 5, TOP + 34 + i * 11, k.ink), text(g, String(n), at + w - 5, TOP + 34 + i * 11, UI.text, 'r')))
    },
  }
}
