import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { W } from '../data/look/screen'
import { nav } from '../ui/nav/nav'
import { smooth } from '../ui/nav/smooth'
import { gauge } from '../ui/parts/bar'
import { panel } from '../ui/parts/panel'
import { text, width } from '../ui/text/text'
import { place } from '../world/place/place'

type Paint = (g: Ctx, name: string, right: number) => void

const main = document.querySelector('main')!, bar = nav([0, 0, 0, 0].map(() => () => {})), X = W - 300, CW = 300, CH = 76, K = 4, R = W - 94, GOAL = 'Unlock the ability to visit the Lair at any time'
const SONGS = ['Gliding Along the Horizon', 'Searching Along the Horizon', 'Together']
const CAPS: Record<string, string[]> = {
  A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'], D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'],
  F: ['111', '100', '110', '100', '100'], G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'], J: ['001', '001', '001', '101', '010'],
  K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'], M: ['101', '111', '111', '101', '101'], N: ['110', '101', '101', '101', '101'], O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'], Q: ['010', '101', '101', '111', '011'], R: ['110', '101', '110', '101', '101'], S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'], V: ['101', '101', '101', '101', '010'], W: ['101', '101', '111', '111', '101'], X: ['101', '101', '010', '101', '101'], Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'],
}
const span = (s: string) => [...s].reduce((w, ch) => w + (CAPS[ch] ? 4 : 3), -1)

function caps(g: Ctx, s: string, right: number, top: number, col: string) {
  for (const [ink, e] of [[UI.panel, 1], [col, 0]] as const) {
    let x = right - span(s)
    g.fillStyle = ink
    for (const ch of s) {
      CAPS[ch]?.forEach((row, j) => [...row].forEach((c, i) => c === '1' && g.fillRect(x + i - e, top + j - e, 1 + e * 2, 1 + e * 2)))
      x += CAPS[ch] ? 4 : 3
    }
  }
}

function beat(g: Ctx, x: number, col: string) {
  ;[5, 8, 4, 6].forEach((h, i) => {
    g.fillStyle = UI.panel
    g.fillRect(x + i * 4 - 1, 20 - h, 4, h + 2)
    g.fillStyle = col
    g.fillRect(x + i * 4, 21 - h, 2, h)
  })
}

function option(title: string, about: string, paint: Paint, names = SONGS.slice(0, 1), notes: string[] = []) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  names.forEach((name, n) => {
    if (notes[n]) sec.insertAdjacentHTML('beforeend', `<p class="note">${notes[n]}</p>`)
    const c = sec.appendChild(mk(CW * K, CH * K)), g = ctx(c)
    g.scale(K, K)
    g.imageSmoothingEnabled = false
    g.translate(-X, 0)
    g.drawImage(place().art, 0, 0)
    bar.draw(g, false, false)
    smooth(g)
    text(g, 'Kill 3 Butterflies', W - 8, 41, UI.text, 'r', UI.panel)
    gauge(g, W - 72, 48, 64, 1 / 3, UI.accent)
    text(g, '1 / 3', W - 78, 54, UI.accent, 'r', UI.panel)
    text(g, GOAL, W - 8, 66, UI.gold, 'r', UI.panel)
    paint(g, name, R)
  })
}

option('Now', 'White with a dark edge, the same letters as the objective under it.', (g, name, r) => (text(g, name, r, 20, UI.text, 'r', UI.panel), beat(g, r - width(name) - 18, UI.accent)))
option('<b>1</b>Gray', 'The same letters in the gray the game uses for quiet text, and gray bars. The smallest change.', (g, name, r) => (text(g, name, r, 20, UI.dim, 'r', UI.panel), beat(g, r - width(name) - 18, UI.dim)))
option('<b>2</b>Small capitals', 'A smaller set of letters, 5 pixels tall against 7, all capitals, in gray. Reads as a label, not as a sentence like the objective.', (g, name, r) => (caps(g, name.toUpperCase(), r, 13, UI.dim), beat(g, r - span(name.toUpperCase()) - 18, UI.dim)))
option('<b>3</b>Small capitals on a plate', 'The small capitals on a dark plate joined to the music icon, so the name belongs to the icons and nothing floats over the map.', (g, name, r) => {
  const w = span(name.toUpperCase()) + 26
  panel(g, r - w + 4, 8, w + 2, 17, UI.line, UI.panel)
  caps(g, name.toUpperCase(), r, 14, UI.border)
  beat(g, r - w + 9, UI.dim)
})
option('<b>4</b>Shown for a moment', 'The name shows in gray for 5 seconds when a track starts, then fades away. After that only the icons are there; pointing at the music icon brings the name back.', (g, name, r) => {
  if (name) text(g, name, r, 20, UI.dim, 'r', UI.panel), beat(g, r - width(name) - 18, UI.dim)
}, [SONGS[0], ''], ['The first 5 seconds of a track:', 'The rest of the time:'])
option('<b>2</b>Small capitals, longest and shortest name', 'Option 2 again with the longest and the shortest track names, to check the fit.', (g, name, r) => (caps(g, name.toUpperCase(), r, 13, UI.dim), beat(g, r - span(name.toUpperCase()) - 18, UI.dim)), SONGS.slice(1))
