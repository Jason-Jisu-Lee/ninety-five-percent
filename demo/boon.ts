import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { LAIR } from '../data/look/lair'
import { ORB, UI } from '../data/look/palette'
import { H } from '../data/look/screen'
import { disc } from '../ui/parts/disc'
import { box } from '../ui/parts/panel'
import { text } from '../ui/text/text'
import { marsh } from '../world/place/marsh'

const main = document.querySelector('main')!, art = marsh(47).art, CW = 210, CH = 70

function figure(title: string, about: string, low = false) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  const c = sec.appendChild(mk(CW, CH)), g = ctx(c)
  Object.assign(c.style, { width: CW * 4 + 'px', height: CH * 4 + 'px' })
  g.drawImage(art, 0, low ? H - CH : 0, CW, CH, 0, 0, CW, CH)
  if (low) g.setTransform(1, 0, 0, 1, 0, CH - H)
  return g
}

function counter(g: Ctx) {
  g.fillStyle = ORB['#']
  g.fillRect(14, 11, 4, 6)
  g.fillRect(13, 12, 6, 4)
  text(g, '48,250', 23, 18, UI.text, undefined, UI.panel)
  g.fillStyle = UI.panel
  g.fillRect(12, 31, 68, 6)
  g.fillStyle = UI.foe
  g.fillRect(13, 32, 60, 4)
}

const a = figure('<b>1</b>Under the lifeblood', 'A line under the health bar, top left. It shows only once you have a bonus.')
counter(a)
text(a, 'Kill bonus x1.21', 13, 50, UI.accent, undefined, UI.panel)

const b = figure('<b>2</b>Beside the lifeblood', 'A short tag on the same line as the lifeblood. Pointing at it says "Damage and health x1.21 from rare prey, until the run ends".')
counter(b)
box(b, 70, 8, 40, 14, UI.accent, UI.panel)
text(b, 'x1.21', 90, 18, UI.accent, 'c')

const c = figure('<b>3</b>By the Lair button', 'A tag beside the Lair button, bottom left, with the other things that last one run.', true)
disc(c, 34, H - 32, 16, UI.line)
LAIR.forEach((row, j) => [...row].forEach((ch, i) => {
  if (ch === '.') return
  c.fillStyle = ch === 's' ? '#a8a294' : UI.text
  for (const x of i ? [34 - i, 34 + i] : [34]) c.fillRect(x, H - 32 - 11 + j, 1, 1)
}))
text(c, 'Kill bonus x1.21', 58, H - 28, UI.accent, undefined, UI.panel)
