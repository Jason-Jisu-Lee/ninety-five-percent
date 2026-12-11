import { num } from '../core/math/num'
import { own } from '../core/save/save'
import { blend, ctx, mk, type Ctx } from '../core/screen/canvas'
import { FOREST, UI } from '../data/look/palette'
import { key } from '../ui/parts/key'
import { pair } from '../ui/text/pair'
import { BITE, COOL, EX, FX, MID, type Hold, type Look } from './hold'

const PRESS = .12, SNAP = .12, BURST = .3, POP = .1, KX = FX - 14, KY = MID - 30, TAU = 2 * Math.PI

function art(w: number, h: number, paint: (g: Ctx) => void) {
  const g = ctx(mk(w, h))
  paint(g)
  return g.canvas
}

const UP = art(11, 13, g => key(g, 0, 0, 'D')), DIM = art(11, 13, g => {
  g.drawImage(UP, 0, 0)
  Object.assign(g, { globalCompositeOperation: 'source-atop', globalAlpha: .6, fillStyle: UI.night }).fillRect(0, 0, 11, 13)
}), BIG = art(40, 13, g => pair(g, num(own('power') * 2), num(own('power')) + '+' + num(own('power')), 20, 9))

const cap = (fill: boolean) => ({ g, age, cool }: Hold) => {
  const n = Math.round(13 * (1 - cool / COOL))
  if (age < PRESS) key(g, KX, KY, 'D', true)
  else if (!cool) g.drawImage(UP, KX, KY)
  else if (fill) g.drawImage(DIM, KX, KY), g.drawImage(UP, 0, 13 - n, 11, n, KX, KY + 13 - n, 11, n)
}, FILLED = cap(true)

function jaws({ g, age, r }: Hold) {
  const d = Math.round(r + 6 - 7 * Math.min(1, age / SNAP))
  if (age >= SNAP + .1) return
  g.fillStyle = UI.gold
  for (const s of [-1, 1]) {
    const x = EX + s * d, o = s < 0 ? x : x - 1
    g.fillRect(x, MID - 4, 1, 9)
    g.fillRect(o, MID - 4, 2, 1)
    g.fillRect(o, MID + 4, 2, 1)
  }
}

function ring(g: Ctx, x: number, r: number, dots: number, fade: number) {
  g.globalAlpha = fade
  g.fillStyle = FOREST.yellow
  for (let i = 0; i < dots; i++) g.fillRect(Math.round(x + Math.cos(i / dots * TAU) * r), Math.round(MID + Math.sin(i / dots * TAU) * r), 1, 1)
  g.globalAlpha = 1
}

export const LOOKS: Look[] = [
  { name: 'Minimal', draw: cap(false) },
  { name: 'Hit stop', stop: .1, snd: 'thump', draw: FILLED },
  { name: 'Jaw snap', snd: 'tap', mark: h => [h.r, h.cool ? UI.foe : blend(UI.foe, UI.gold, .75)], draw: jaws },
  {
    name: 'Flash and shake', flash: .15, shake: true, pop: POP, mark: h => [h.r + +(!h.cool && h.t % 1 < .5), UI.foe],
    draw: ({ g, age }) => age < POP && (g.imageSmoothingEnabled = false, g.drawImage(BIG, EX - 40, MID - 28, 80, 26)),
  },
  {
    name: 'Gold burst',
    draw: h => {
      if (!h.cool) ring(h.g, EX, h.r + 1 + h.t % 1 * 4, 48, 1 - h.t % 1)
      if (h.age < BURST) ring(h.g, BITE, 3 + h.age / BURST * 14, 12, 1 - (h.age / BURST) ** 2)
    },
  },
  { name: 'D key, hit stop, jaw snap', stop: .1, snd: 'thump', draw: h => (FILLED(h), jaws(h)) },
]
