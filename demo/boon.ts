import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { ORB, UI } from '../data/look/palette'
import { blood } from '../ui/blood/blood'
import { badge } from '../ui/parts/badge'
import { gauge } from '../ui/parts/bar'
import { gem } from '../ui/parts/icons'
import { box } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { tiny, tinyWidth } from '../ui/text/tiny'
import { marsh } from '../world/place/marsh'

type Tag = (g: Ctx, s: string, x: number) => number

const main = document.querySelector('main')!, art = marsh(47).art, CW = 204, CH = 44, K = 3, ROOM = width('+99') + 10

function figure(title: string, about: string, tag: Tag) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p><div></div>`
  for (const [s, gain] of [['x1.21', '+12'], ['x10.00', '']]) {
    const c = sec.lastElementChild!.appendChild(mk(CW, CH)), g = ctx(c)
    Object.assign(c.style, { width: CW * K + 'px', height: CH * K + 'px' })
    g.drawImage(art, 0, 0)
    const edge = blood(g, 48250, false, false), end = tag(g, s, edge + 6)
    text(g, gain, end + 6, 15, ORB['#'], undefined, UI.panel)
    ;['Dart', 'Second Wind', 'Wing Clip'].forEach((name, i) => {
      const x = end + ROOM + i * 19
      box(g, x, 7, 17, 17, UI.line, UI.panel)
      badge(g, name, x + 2, 9)
    })
    gauge(g, 14, 31, 64, .6, ORB['#'])
  }
}

figure('<b>1</b>Tag', 'A green box with the number in it.', (g, s, x) => {
  const w = width(s) + 9
  box(g, x, 8, w, 14, UI.accent, UI.panel)
  text(g, s, x + 5, 19, UI.accent)
  return x + w
})

figure('<b>2</b>Plain number', 'The number alone in green, same size as the lifeblood.', (g, s, x) => {
  text(g, s, x, 19, UI.accent, undefined, UI.panel)
  return x + width(s)
})

figure('<b>3</b>Small number', 'A small gold number raised beside the lifeblood, like a power.', (g, s, x) => {
  for (const [col, e] of [[UI.panel, 1], [UI.gold, 0]] as const) for (const [i, j] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) (g.fillStyle = col, g.fillRect(x + i - e, 11 + j - e, 1 + e * 2, 1 + e * 2))
  tiny(g, s.slice(1), x + 5, 9, UI.gold)
  return x + 5 + tinyWidth(s.slice(1))
})

figure('<b>4</b>Ability box', 'Drawn like the ability boxes and the first of their row.', (g, s, x) => {
  const w = width(s) + 8
  box(g, x, 7, w, 17, UI.line, UI.panel)
  text(g, s, x + 4, 19, UI.accent)
  return x + w
})

figure('<b>5</b>Mark and number', 'An orange mark, the color of rare prey, then the number in white.', (g, s, x) => {
  gem(g, x + 2, 15, UI.rare)
  text(g, s, x + 8, 19, UI.text, undefined, UI.panel)
  return x + 8 + width(s)
})
