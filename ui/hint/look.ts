import { clamp } from '../../core/math/clamp'
import { save, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { LOOK as L } from '../../data/game/hints'
import { QUESTS } from '../../data/game/quests'
import { LAIR } from '../../data/look/lair'
import { UI } from '../../data/look/palette'
import { panel } from '../parts/panel'
import { since } from '../quest/quest'
import { text, width } from '../text/text'
import { wrap } from '../text/wrap'

const HATCH = QUESTS.findIndex(q => q.kind === 'hatch'), LINES = L.lines.flatMap(l => wrap(l, L.wide)), W = Math.max(...LINES.map(width)) + 44, H = LINES.length * 12 + 14, Y = 64
let from = 0

export function look(g: Ctx) {
  const now = performance.now() / 1000
  if (!save.looked && (save.quest === HATCH ? since() >= L.wait : save.quest > HATCH)) [from, save.looked] = [now, true], store()
  const u = now - from
  if (!from || u > L.stay + L.slide) return
  const k = Math.min(clamp(u / L.slide), clamp((L.stay + L.slide - u) / L.slide)), x = Math.round(-W + (W + 6) * (1 - (1 - k) ** 3))
  panel(g, x, Y, W, H, UI.faint, UI.panel)
  LAIR.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return
    g.fillStyle = ch === 's' ? '#8f7642' : UI.gold
    for (const cx of i ? [x + 15 - i, x + 15 + i] : [x + 15]) g.fillRect(cx, Y + (H - LAIR.length >> 1) + j, 1, 1)
  }))
  LINES.forEach((l, i) => text(g, l, x + 34, Y + 14 + i * 12, UI.text))
  g.fillStyle = UI.gold
  g.fillRect(x + 4, Y + H - 3, Math.round((W - 8) * clamp(1 - u / L.stay)), 1)
}
