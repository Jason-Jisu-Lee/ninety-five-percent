import { clamp } from '../core/math/clamp'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { TIPS as T } from '../data/game/hints'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { panel } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { wrap } from '../ui/text/wrap'

const SAY = T.list[0].say, LINES = wrap(SAY, T.wide), TW = Math.max(...LINES.map(width)), main = document.querySelector('main')!, shots: [Ctx, Style][] = []
type Style = { pad: number; draw(g: Ctx, x: number, w: number, h: number): void; ink: string; bar: string; edge?: string }
let n = 1, u = 0, last = performance.now()

function shot(title: string, note: string, s: Style) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2><b>${n++}</b>${title}</h2><p>${note}</p>`
  const g = ctx(sec.appendChild(mk(W * 2, H * 2)))
  g.imageSmoothingEnabled = false
  g.setTransform(2, 0, 0, 2, 0, 0)
  shots.push([g, s])
}

shot('See-through', 'The same dark box at about 70% so the pond shows through, with a soft gray frame.', {
  pad: 6, ink: UI.text, bar: UI.gold,
  draw(g, x, w, h) {
    g.globalAlpha = .7
    panel(g, x, T.top, w, h, UI.faint, UI.night)
    g.globalAlpha = 1
  },
})
shot('Parchment card', 'A light cream card with a gold frame and dark brown letters, like a note pinned to the screen.', {
  pad: 6, ink: '#2b2118', bar: '#8f7642',
  draw(g, x, w, h) {
    panel(g, x, T.top, w, h, UI.gold, '#e9e2d4')
  },
})
shot('Green stripe', 'A dark green-gray box, lighter than black, with a green stripe down its left side: the usual look for a message that informs.', {
  pad: 9, ink: UI.text, bar: UI.accent,
  draw(g, x, w, h) {
    panel(g, x, T.top, w, h, UI.line, '#1f2e29')
    g.fillStyle = UI.accent
    g.fillRect(x + 3, T.top + 3, 2, h - 6)
  },
})
shot('Icon badge', 'A warm brown box with a gold frame and a gold "!" circle on its left, so the eye knows it is a tip before reading.', {
  pad: 22, ink: UI.text, bar: UI.gold,
  draw(g, x, w, h) {
    panel(g, x, T.top, w, h, UI.gold, '#2e2620')
    g.fillStyle = UI.gold
    for (let j = -6; j <= 6; j++) {
      const r = Math.floor(Math.sqrt(42 - j * j))
      g.fillRect(x + 11 - r, T.top + h / 2 + j, r * 2 + 1, 1)
    }
    text(g, '!', x + 11, T.top + h / 2 + 3, '#2e2620', 'c')
  },
})
shot('Fading strip', 'No box: a dark strip from the screen edge that fades out to the right, with outlined letters on it.', {
  pad: 6, ink: UI.text, bar: UI.gold, edge: UI.panel,
  draw(g, x, w, h) {
    g.fillStyle = UI.night
    g.globalAlpha = .75
    g.fillRect(0, T.top, Math.max(0, x + w - 8), h)
    for (let i = 0; i < 8; i++) g.globalAlpha = .75 * (1 - (i + 1) / 9), g.fillRect(x + w - 8 + i * 5, T.top, 5, h)
    g.globalAlpha = 1
  },
})

const img = new Image()
img.src = './tip/pond.png'
img.onload = () => requestAnimationFrame(function loop(t: number) {
  u = (u + (t - last) / 1000) % (T.hold + 1)
  last = t
  for (const [g, s] of shots) {
    const w = TW + s.pad + 6, h = LINES.length * 11 + 12, k = 1 - clamp(Math.min(u / T.slide, (T.hold - u) / T.slide)), x = Math.round(T.left - (w + T.left + 40) * k * k)
    g.drawImage(img, 0, 0, W, H)
    if (u < T.hold) {
      s.draw(g, x, w, h)
      LINES.forEach((l, i) => text(g, l, x + s.pad, T.top + 12 + i * 11, s.ink, undefined, s.edge))
      g.fillStyle = s.bar
      g.fillRect(x + s.pad, T.top + h - 5, Math.round((w - s.pad - 6) * clamp(1 - u / T.hold)), 1)
    }
  }
  requestAnimationFrame(loop)
})
