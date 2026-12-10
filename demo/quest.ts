import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR } from '../data/dragonfly/colors'
import { LAIR } from '../data/look/lair'
import { ORB, UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { blood } from '../ui/blood/blood'
import { nav } from '../ui/nav/nav'
import { smooth } from '../ui/nav/smooth'
import { badge } from '../ui/parts/badge'
import { gauge } from '../ui/parts/bar'
import { disc } from '../ui/parts/disc'
import { orb } from '../ui/parts/icons'
import { box } from '../ui/parts/panel'
import { SPOT } from '../ui/recall/button'
import { text, width } from '../ui/text/text'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'

type Quest = [say: string, got: number, of: number, pay: string, coin: boolean]

const main = document.querySelector('main')!, bar = nav([0, 0, 0, 0].map(() => () => {})), fly = wear(COLOR), SONG = 'Gliding Along the Horizon', EDGE = 24 + width('1250') + width('+99') + 10
const KILL: Quest = ['Kill 3 Butterflies', 1, 3, 'Unlock the ability to visit the Lair at any time', false], BUY: Quest = ['Unlock Ladybug', 0, 1, '+200', true]

function figure(title: string, about: string, molt: boolean, paint: (g: Ctx) => void) {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  const c = sec.appendChild(mk(W * 2, H * 2)), g = ctx(c)
  g.scale(2, 2)
  g.imageSmoothingEnabled = false
  g.drawImage(place().art, 0, 0)
  for (const [x, y, ang] of [[392, 150, .4], [468, 226, 2.4]]) {
    const head = ((Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings) + DF.headings) % DF.headings, [spr, sh] = fly(head, 0), half = spr.width >> 1
    g.drawImage(sh, x + 7 - half, y - half)
    g.drawImage(spr, x - half, y - 10 - half)
  }
  blood(g, 1250, false, false)
  box(g, EDGE, 7, 17, 17, UI.line, UI.panel)
  badge(g, 'Dart', EDGE + 2, 9)
  if (molt) gauge(g, 14, 31, 64, .6, ORB['#'])
  bar.draw(g, false, false)
  smooth(g)
  text(g, SONG, W - 94, 20, UI.text, 'r', UI.panel)
  disc(g, SPOT[0], SPOT[1], 16, UI.line)
  LAIR.forEach((line, j) => [...line].forEach((ch, i) => {
    if (ch === '.') return
    g.fillStyle = ch === 's' ? '#a8a294' : UI.text
    for (const x of i ? [SPOT[0] - i, SPOT[0] + i] : [SPOT[0]]) g.fillRect(x, SPOT[1] - 11 + j, 1, 1)
  }))
  paint(g)
}

function right(g: Ctx, [say, got, of, pay, coin]: Quest) {
  const r = W - 8, low = of > 1 ? 12 : 0
  text(g, say, r, 41, UI.text, 'r', UI.panel)
  if (of > 1) gauge(g, r - 64, 48, 64, got / of, UI.accent), text(g, `${got} / ${of}`, r - 70, 54, UI.accent, 'r', UI.panel)
  text(g, pay, r, 54 + low, UI.gold, 'r', UI.panel)
  if (coin) orb(g, r - width(pay) - 6, 50 + low, '', UI.panel)
}

function left(g: Ctx, [say, got, of, pay, coin]: Quest, y: number) {
  const low = of > 1 ? 12 : 0, count = `${got} / ${of}`
  text(g, say, 13, y, UI.text, undefined, UI.panel)
  if (of > 1) gauge(g, 13, y + 7, 64, got / of, UI.accent), text(g, count, 83, y + 13, UI.accent, undefined, UI.panel)
  if (coin) orb(g, 15, y + 9 + low, '', UI.panel)
  text(g, pay, coin ? 21 : 13, y + 13 + low, UI.gold, undefined, UI.panel)
}

function line(g: Ctx, [say, got, of, pay, coin]: Quest, y: number) {
  const count = of > 1 ? `${got} / ${of}` : '', a = 13 + width(say) + 8, b = a + (count ? width(count) + 8 : 0)
  text(g, say, 13, y, UI.text, undefined, UI.panel)
  text(g, count, a, y, UI.accent, undefined, UI.panel)
  if (coin) orb(g, b + 2, y - 4, '', UI.panel)
  text(g, pay, b + (coin ? 8 : 0), y, UI.gold, undefined, UI.panel)
}

figure('Now', 'The objective under the icons at the top right, beside the track name. Shown with the longest reward text in the game.', true, g => right(g, KILL))
figure('<b>1</b>Under the lifeblood', 'The same three lines, moved to the top left and lined up with the lifeblood: the objective, its count and bar, its reward. With Molts owned it sits under the molt bar.', true, g => left(g, KILL, 51))
figure('<b>1</b>Under the lifeblood, early game', 'The same place before Molts and with a short objective: no molt bar, so it moves up under the lifeblood.', false, g => left(g, BUY, 41))
figure('<b>2</b>Under the lifeblood, on one line', 'Everything on a single line where it fits: objective, count, reward. A long reward like this one drops to a second line. Takes the least room.', true, g => (line(g, ['Kill 3 Butterflies', 1, 3, '', false], 51), text(g, KILL[3], 13, 63, UI.gold, undefined, UI.panel)))
figure('<b>2</b>On one line, early game', 'A short objective fits on one line.', false, g => line(g, BUY, 41))
