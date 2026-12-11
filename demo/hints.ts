import { clamp } from '../core/math/clamp'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { gauge } from '../ui/parts/bar'
import { chevron } from '../ui/parts/chevron'
import { orb } from '../ui/parts/icons'
import { marks } from '../ui/parts/marks'
import { panel } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { wrap } from '../ui/text/wrap'

const SAY = 'You can queue another manual target while a dragonfly is fighting the initial target', HOLD = 8, main = document.querySelector('main')!, shots: [Ctx, (g: Ctx, a: number) => void][] = []
const fade = (u: number) => clamp(Math.min(u / .3, (HOLD - u) / .4))
const box = (g: Ctx, lines: string[], x: number, y: number, k: number, frame: string) => {
  const w = (Math.max(...lines.map(width)) + 10) * k, h = (lines.length * 11 + 7) * k
  panel(g, Math.round(x - w / 2), y, w, h, frame, UI.panel)
  lines.forEach((l, i) => text(g, l, x, y + (12 + i * 11) * k, UI.text, 'c', undefined, k))
}
let n = 1, u = 0, last = performance.now()

function shot(title: string, note: string, draw: (g: Ctx, a: number) => void) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2><b>${n++}</b>${title}</h2><p>${note}</p>`
  const g = ctx(sec.appendChild(mk(W * 2, H * 2)))
  g.imageSmoothingEnabled = false
  shots.push([g, draw])
}

const load = (src: string) => new Promise<HTMLImageElement>(ok => {
  const i = new Image()
  i.onload = () => ok(i)
  i.src = src
})

Promise.all(['./hud/now.png', './hud/pond.png'].map(load)).then(([now, pond]) => {
  const keep = (g: Ctx, x: number, y: number, w: number, h: number) => g.drawImage(now, x * 2, y * 2, w * 2, h * 2, x, y, w, h)
  function base(g: Ctx) {
    g.drawImage(pond, 0, 0)
    keep(g, 0, 0, 455, 30)
    keep(g, 455, 0, 185, 26)
    keep(g, 0, 300, 640, 60)
    const q = 'Kill 3 June Beetles', r = W - 8
    text(g, q, r, 41, UI.text, 'r', UI.panel)
    gauge(g, r - 64, 48, 64, 1 / 3, UI.accent)
    text(g, '1 / 3', r - 70, 54, UI.accent, 'r', UI.panel)
    text(g, '+400', r, 66, UI.gold, 'r', UI.panel)
    orb(g, r - width('+400') - 6, 62, '', UI.panel)
    marks(g, 352, 143, 9, UI.foe)
    marks(g, 399, 190, 7, UI.foe)
  }
  shot('Small line, top middle', 'One line under the top bar, at today\'s letter size, in a dark box. Fades in, stays 8 seconds, fades out.', (g, a) => {
    g.globalAlpha = a
    box(g, [SAY], W / 2, 34, 1, UI.faint)
  })
  shot('Big box, top middle', 'Twice the letter size in a dark box with a gold frame, two lines.', (g, a) => {
    g.globalAlpha = a
    box(g, wrap(SAY, 270), W / 2, 76, 2, UI.gold)
  })
  shot('Pointing at the Dragonfly', 'A box above the fighting Dragonfly with an arrow down to it. It follows the Dragonfly while it shows.', (g, a) => {
    const lines = wrap(SAY, 200), w = Math.max(...lines.map(width)) + 10, h = lines.length * 11 + 7, x = 352, top = 118 - h
    g.globalAlpha = a
    panel(g, x - w / 2, top, w, h, UI.faint, UI.panel)
    lines.forEach((l, i) => text(g, l, x, top + 12 + i * 11, UI.text, 'c'))
    chevron(g, x - 2, top + h + 3, 1)
  })
  shot('Corner note with a timer', 'Bottom left, above the Lair button. A thin bar under the line runs out while it shows, so the player knows it will leave by itself.', (g, a) => {
    const lines = wrap(SAY, 230), w = Math.max(...lines.map(width)) + 12, h = lines.length * 11 + 12, top = 250 - h
    g.globalAlpha = a
    panel(g, 6, top, w, h, UI.faint, UI.panel)
    lines.forEach((l, i) => text(g, l, 12, top + 12 + i * 11, UI.text))
    g.fillStyle = UI.gold
    g.fillRect(12, top + h - 5, Math.round((w - 12) * clamp(1 - u / HOLD)), 1)
  })
  shot('Under the objective', 'The hint sits under the objective in green, as part of it, and stays until the objective is done.', (g, a) => {
    g.globalAlpha = a
    wrap(SAY, 170).forEach((l, i) => text(g, l, W - 8, 82 + i * 12, UI.accent, 'r', UI.panel))
  })
  shots.forEach(([g]) => g.setTransform(2, 0, 0, 2, 0, 0))
  requestAnimationFrame(function loop(t: number) {
    u = (u + (t - last) / 1000) % (HOLD + 1)
    last = t
    for (const [g, draw] of shots) {
      base(g)
      draw(g, fade(u))
      g.globalAlpha = 1
    }
    requestAnimationFrame(loop)
  })
})
