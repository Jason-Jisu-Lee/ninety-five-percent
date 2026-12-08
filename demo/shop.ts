import { ctx, mk, type Ctx } from '../core/screen/canvas'
import list from '../data/lair/list.json'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { box } from '../ui/parts/panel'
import { text } from '../ui/text/text'

const main = document.querySelector('main')!, EVO = UI.rare, OWN = UI.gold, OFF = UI.line, INK = [OFF, EVO, OWN], BG = '#0c1211', TABS = list.filter(c => c.side === 'Evolution').map(c => c.name)
const P = (g: Ctx, x: number, y: number, w: number, h: number, edge: string = OFF, fill: string = UI.panel) => box(g, x, y, w, h, edge, fill)
const st = (i: number) => i % 5 === 0 ? 2 : i % 3 === 0 ? 0 : 1

const sec = main.appendChild(document.createElement('section')), c = sec.appendChild(mk(W, H)), g = ctx(c)
Object.assign(c.style, { width: W * 2 + 'px', height: H * 2 + 'px' })
g.fillStyle = BG
g.fillRect(0, 0, W, H)
text(g, 'Evolution', 12, 18, EVO, undefined, undefined, 2)
text(g, '1,250 EP', W - 12, 16, EVO, 'r')
TABS.forEach((n, i) => {
  const w = (616 - (TABS.length - 1) * 6) / TABS.length, x = 12 + i * (w + 6)
  P(g, x, 30, w, 22, i ? OFF : EVO)
  text(g, n, x + w / 2, 45, i ? UI.dim : EVO, 'c')
})
for (let i = 0; i < 7; i++) {
  const y = 60 + i * 38, s = st(i + 1)
  P(g, 12, y, 616, 34, i === 1 ? EVO : OFF)
  P(g, 22, y + 10, 14, 14, INK[s])
  text(g, s ? '?' : '', 29, y + 21, INK[s], 'c')
  text(g, 'Upgrade name', 46, y + 15, UI.text)
  text(g, 'What it does, in one line', 46, y + 27, UI.dim)
  P(g, 564, y + 10, 54, 15, INK[s])
  text(g, s > 1 ? 'Owned' : '100 EP', 591, y + 21, s ? INK[s] : UI.dim, 'c')
}
P(g, W - 86, H - 26, 74, 18, UI.border)
text(g, 'Continue', W - 49, H - 13, UI.text, 'c')
