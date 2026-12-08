import { clamp } from '../../core/math/clamp'
import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { RARE } from '../../data/game/rare'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { drawPrey } from '../../world/creatures/draw'
import type { Prey } from '../../world/creatures/prey'
import { place } from '../../world/place/place'
import { hovered } from '../parts/hovered'
import { box } from '../parts/panel'
import { text } from '../text/text'

const LINES = ['You will sometimes encounter rare prey.', 'They pay far more LB, but are stronger.', 'They can only be manually targeted.', 'But beware...']
const CW = 280, CH = 212, CX = W - CW >> 1, CY = H - CH >> 1, BW = 54, BH = 15, BX = W - BW >> 1, BY = CY + CH - 22, ZW = 60, ZH = 50, GUARD = 300, FADE = 300
const shade = ctx(mk(W, H)), zoom = ctx(mk(ZW, ZH))

function sheet(g: Ctx) {
  const a = g.globalAlpha
  g.globalAlpha = .9 * a
  g.fillStyle = UI.panel
  g.fillRect(CX + 2, CY, CW - 4, CH)
  for (const i of [0, 1]) for (const e of [CX + i, CX + CW - 1 - i]) g.fillRect(e, CY + 2 - i, 1, CH - 4 + 2 * i)
  g.globalAlpha = a
  g.fillStyle = UI.dim
  g.fillRect(CX + 1, CY, CW - 2, 1)
}

function light(g: Ctx, x: number, y: number, a: number) {
  const r = RARE.light
  shade.clearRect(0, 0, W, H)
  shade.fillStyle = UI.night
  shade.fillRect(0, 0, W, H)
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy))
    shade.clearRect(x - dx, y + dy, 2 * dx + 1, 1)
  }
  g.globalAlpha = .72 * a
  g.drawImage(shade.canvas, 0, 0)
}

export function rareIntro() {
  let p: Prey | null = null, since = 0, sel = -1
  const on = (x: number, y: number) => x >= BX && x < BX + BW && y >= BY && y < BY + BH
  const close = () => void (performance.now() - since > GUARD && (p = null))
  return {
    shown: () => !!p,
    open(prey: Prey) {
      ;[p, since, sel] = [prey, performance.now(), -1]
    },
    hover: (x: number, y: number) => (sel = hovered(on(x, y) ? 0 : -1, sel)) >= 0,
    click(x: number, y: number) {
      if (on(x, y)) close()
    },
    key(k: string) {
      if (k === 'Enter' || k === ' ' || k === 'Escape') close()
      return true
    },
    draw(g: Ctx) {
      if (!p) return
      const now = performance.now(), t = now / 1000, a = clamp((now - since) / FADE), r = p.rare!, x = Math.round(p.x), y = Math.round(p.y - p.h * .5), R = RARE.light
      light(g, x, y, a)
      g.globalAlpha = a
      g.fillStyle = r.ink
      for (let i = 0, n = Math.ceil(R * 7); i < n; i++) g.fillRect(Math.round(x + Math.cos(i / n * 6.283) * (R + 1)), Math.round(y + Math.sin(i / n * 6.283) * (R + 1)), 1, 1)
      const ax = x > W / 2 ? CX + CW : CX, ay = clamp(y, CY + 12, CY + CH - 12), d = Math.hypot(x - ax, y - ay), ex = x - (x - ax) * (R + 2) / d, ey = y - (y - ay) * (R + 2) / d
      for (let i = 0, n = Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))); i <= n; i++) g.fillRect(Math.round(ax + (ex - ax) * i / n), Math.round(ay + (ey - ay) * i / n), 1, 1)
      sheet(g)
      text(g, 'Rare Prey', W / 2, CY + 16, UI.gold, 'c')
      zoom.setTransform(1, 0, 0, 1, 0, 0)
      zoom.clearRect(0, 0, ZW, ZH)
      zoom.drawImage(place().art, Math.round(p.x) - ZW / 2, Math.round(p.y) - 40, ZW, ZH, 0, 0, ZW, ZH)
      zoom.setTransform(1, 0, 0, 1, ZW / 2 - Math.round(p.x), 40 - Math.round(p.y))
      drawPrey(zoom, p, t, true)
      drawPrey(zoom, p, t)
      g.drawImage(zoom.canvas, CX + 14, CY + 26, ZW * 2, ZH * 2)
      RARE.kinds.forEach((k, i) => {
        const ry = CY + 36 + i * 30
        drawPrey(g, { ...p!, rare: k, x: CX + 166, y: ry + 12, h: 6, ang: -Math.PI / 2, flash: 0, swing: 1 }, t)
        text(g, k.name, CX + 192, ry + 4, k.ink)
        text(g, `x${k.pay} LB`, CX + 192, ry + 15, UI.dim)
      })
      LINES.forEach((l, i) => text(g, l, W / 2, CY + 140 + i * 12, UI.text, 'c'))
      const col = sel === 0 ? UI.border : UI.line
      box(g, BX, BY, BW, BH, col, col)
      text(g, 'Got it', W / 2, BY + 11, sel === 0 ? UI.panel : UI.text, 'c')
      g.globalAlpha = 1
    },
  }
}
