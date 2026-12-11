import { clamp } from '../core/math/clamp'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { NEWS } from '../data/game/hints'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { banner } from '../ui/parts/banner'
import { brackets, pulse } from '../ui/parts/brackets'
import { panel } from '../ui/parts/panel'
import { SLOTS } from '../ui/shop/bar'
import { text, width } from '../ui/text/text'

const TITLE = 'Stronger Prey', LINE = 'You can now unlock stronger prey', main = document.querySelector('main')!, shots: [Ctx, (g: Ctx) => void][] = []
const fade = (u: number) => clamp(Math.min(u / .25, (NEWS.hold - u) / .4))
let n = 0, u = 0, last = performance.now()

function shot(title: string, note: string, draw: (g: Ctx) => void) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2><b>${n++}</b>${title}</h2><p>${note}</p>`
  const g = ctx(sec.appendChild(mk(W * 2, H * 2)))
  g.imageSmoothingEnabled = false
  shots.push([g, draw])
}

const img = new Image()
img.src = './hud/now.png'
img.onload = () => {
  shot('Now', 'The banner as it is today, at its current size and copy.', g => banner(g, NEWS.title, NEWS.lines, u, NEWS.hold))
  shot('Bigger letters', 'Title three times the size in gold, line twice the size, both with a dark outline. Nothing behind them.', g => {
    g.globalAlpha = fade(u)
    text(g, TITLE, W / 2, 92, UI.gold, 'c', UI.panel, 3)
    text(g, LINE, W / 2, 120, UI.text, 'c', UI.panel, 2)
  })
  shot('Bigger letters in a box', 'Same letters inside a dark box with a gold frame, like a popup that asks nothing.', g => {
    const w = Math.max(width(TITLE) * 3, width(LINE) * 2) + 32
    g.globalAlpha = fade(u)
    panel(g, (W - w) / 2, 60, w, 72, UI.gold, UI.panel)
    text(g, TITLE, W / 2, 94, UI.gold, 'c', undefined, 3)
    text(g, LINE, W / 2, 120, UI.text, 'c', undefined, 2)
  })
  shot('Band across the screen', 'A dark band the full width of the screen with gold rules above and below. The same look as the band already used for big moments.', g => {
    g.globalAlpha = fade(u) * .84
    g.fillStyle = UI.night
    g.fillRect(0, 72, W, 70)
    g.globalAlpha = fade(u)
    g.fillStyle = UI.gold
    for (const y of [72, 141]) g.fillRect(0, y, W, 1)
    text(g, TITLE, W / 2, 106, UI.gold, 'c', undefined, 3)
    text(g, LINE, W / 2, 132, UI.text, 'c', undefined, 2)
  })
  shot('Screen dims', 'The whole pond darkens to half while the banner shows. Title four times the size, line twice. The shop bar stays lit so the brackets lead the eye down.', g => {
    g.globalAlpha = fade(u) * .55
    g.fillStyle = UI.night
    g.fillRect(0, 0, W, SLOTS[1] - 12)
    g.globalAlpha = fade(u)
    text(g, TITLE, W / 2, 110, UI.gold, 'c', UI.panel, 4)
    text(g, LINE, W / 2, 140, UI.text, 'c', UI.panel, 2)
  })
  requestAnimationFrame(loop)
}

function loop(now: number) {
  u = (u + (now - last) / 1000) % (NEWS.hold + 1)
  last = now
  for (const [g, draw] of shots) {
    g.setTransform(2, 0, 0, 2, 0, 0)
    g.drawImage(img, 0, 0, W, H)
    brackets(g, SLOTS, pulse(u))
    draw(g)
    g.globalAlpha = 1
  }
  requestAnimationFrame(loop)
}
