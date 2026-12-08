import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { logo } from '../ui/front/logo'
import { box } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { wrap } from '../ui/text/wrap'
import { marsh } from '../world/place/marsh'

const SAVES: ([time: string, n: number, objective: string] | null)[] = [['2:14:08', 19, 'Kill 1 Giant Cicada'], ['0:41:30', 12, 'Unlock Ladybug'], ['0:05:12', 2, 'View Fruit Fly details by clicking it'], null, null]
const LOOKS: [string, string][] = [
  ['Rows', 'Five rows in a box in the middle: slot number, total time played, objective'],
  ['Cards', 'Five cards side by side, the objective wrapped under the time'],
  ['Side list', 'Five rows where the title buttons are, with a Back row under them'],
]
const art = marsh(47).art, main = document.querySelector('main')!, HOT = 0

function figure(title: string, about: string) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  const c = sec.appendChild(mk(W, H))
  Object.assign(c.style, { width: W * 2 + 'px', height: H * 2 + 'px' })
  return ctx(c)
}

function back(g: Ctx) {
  g.drawImage(art, 0, 0)
  g.globalAlpha = .55
  g.fillStyle = UI.night
  g.fillRect(0, 0, W, H)
  g.globalAlpha = 1
  g.drawImage(logo(), 20, 18)
}

function rows(g: Ctx) {
  const w = 380, x = W - w >> 1, y = 118, rh = 30
  text(g, 'Choose a save', W / 2, y - 10, UI.gold, 'c', UI.panel)
  SAVES.forEach((s, i) => {
    const ry = y + i * (rh + 4), hot = i === HOT
    box(g, x, ry, w, rh, hot ? UI.gold : UI.line, UI.panel)
    text(g, String(i + 1), x + 12, ry + 19, hot ? UI.gold : UI.dim)
    if (!s) return text(g, 'Empty', x + 34, ry + 19, UI.dim)
    text(g, `Objective ${s[1]}: ${s[2]}`, x + 34, ry + 13, UI.text)
    text(g, `Played ${s[0]}`, x + 34, ry + 25, UI.dim)
  })
}

function cards(g: Ctx) {
  const cw = 112, ch = 120, gap = 8, x = W - 5 * cw - 4 * gap >> 1, y = 130
  text(g, 'Choose a save', W / 2, y - 10, UI.gold, 'c', UI.panel)
  SAVES.forEach((s, i) => {
    const cx = x + i * (cw + gap), hot = i === HOT
    box(g, cx, y, cw, ch, hot ? UI.gold : UI.line, UI.panel)
    text(g, `Slot ${i + 1}`, cx + cw / 2, y + 16, hot ? UI.gold : UI.dim, 'c')
    if (!s) return text(g, 'Empty', cx + cw / 2, y + 64, UI.dim, 'c')
    text(g, s[0], cx + cw / 2, y + 40, UI.text, 'c', undefined, 2)
    text(g, `Objective ${s[1]}`, cx + cw / 2, y + 62, UI.dim, 'c')
    wrap(s[2], cw - 12).forEach((l, j) => text(g, l, cx + cw / 2, y + 76 + j * 12, UI.text, 'c'))
  })
}

function side(g: Ctx) {
  const w = 250, x = W - 22 - w, rh = 30, y = H - 16 - 5 * (rh + 3) - 18
  SAVES.forEach((s, i) => {
    const ry = y + i * (rh + 3), hot = i === HOT
    box(g, x, ry, w, rh, hot ? UI.gold : UI.line, UI.panel)
    text(g, String(i + 1), x + 10, ry + 19, hot ? UI.gold : UI.dim)
    if (!s) return text(g, 'Empty', x + 26, ry + 19, UI.dim)
    text(g, `Objective ${s[1]}: ${s[2]}`.slice(0, 38), x + 26, ry + 13, UI.text)
    text(g, `Played ${s[0]}`, x + 26, ry + 25, UI.dim)
  })
  text(g, 'Back', x + w - width('Back') - 4, H - 18, UI.text, undefined, UI.panel)
}

LOOKS.forEach(([name, about], i) => {
  const g = figure(`<b>${i + 1}</b>${name}`, about)
  back(g)
  ;[rows, cards, side][i](g)
})
