import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { TIPS as T } from '../../data/game/hints'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import { panel } from '../parts/panel'
import { text, width } from '../text/text'
import { wrap } from '../text/wrap'

export function tip(g: Ctx, say: string, u: number) {
  const lines = wrap(say, T.wide), w = Math.max(...lines.map(width)) + 12, h = lines.length * 11 + 12, left = W - 6 - w
  g.globalAlpha = clamp(Math.min(u / .3, (T.hold - u) / .4))
  panel(g, left, T.top, w, h, UI.faint, UI.panel)
  lines.forEach((l, i) => text(g, l, left + 6, T.top + 12 + i * 11, UI.text))
  g.fillStyle = UI.gold
  g.fillRect(left + 6, T.top + h - 5, Math.round((w - 12) * clamp(1 - u / T.hold)), 1)
  g.globalAlpha = 1
}
