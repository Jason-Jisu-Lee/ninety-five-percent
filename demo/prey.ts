import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { FOREST as C } from '../data/look/palette'
import { MARSH as LOOK } from '../data/place/looks'
import { SHAPES } from '../world/creatures/shapes'
import type { Dot } from '../world/creatures/strokes'
import { wear } from '../world/dragonfly/sprite/sheet'
import { marsh } from '../world/place/marsh'
import { MARSH } from './bugs'

type Make = (dot: Dot, f: number, t: number) => void
type Bug = [name: string, make: Make, beat: number, lands: boolean, about: string]

const BUGS: Bug[] = [
  ['Cicada', MARSH.cicada, 16, true, 'Dark body, red eyes, long clear wings'],
  ['Locust', MARSH.locust, 12, true, 'Sand colored, big hind legs, fan wings'],
  ['Wasp', SHAPES.wasp, 14, false, 'Already in the game, unchanged'],
  ['Mantis', MARSH.mantis, 8, true, 'Bright green, folded striking arms'],
  ['Giant water bug', MARSH.waterbug, 10, true, 'Flat and wide, grabbing front legs'],
  ['Hornet', MARSH.hornet, 16, false, 'Thicker than the Wasp, orange head, amber wings'],
  ['Stag beetle', MARSH.stagbeetle, 12, true, 'Dark red-brown, red antler jaws'],
  ['Rhinoceros beetle', MARSH.rhinobeetle, 10, true, 'The biggest, black-brown, forked horn'],
]

const art = marsh(5).art, main = document.querySelector('main')!

function bug(g: CanvasRenderingContext2D, make: Make, x: number, y: number, h: number, ang: number, f: number, t: number, shadow = false) {
  const c = Math.cos(ang), s = Math.sin(ang), x0 = x + (shadow ? h * .45 : 0), y0 = y - (shadow ? 0 : h * .7)
  make((a, w, col, thin = false) => {
    const px = Math.round(x0 + c * a - s * w), py = Math.round(y0 + s * a + c * w)
    if (shadow && thin && px + py & 1) return
    g.fillStyle = shadow ? C.deep : col
    g.fillRect(px, py, 1, 1)
  }, f, t)
}

const flap = (t: number, beat: number, i: number) => (t * beat + i * .37) % 1 >= .5 ? .45 : 1

function canvas(into: Element, w: number, h: number, zoom: number) {
  const c = into.appendChild(document.createElement('canvas'))
  Object.assign(c, { width: w, height: h })
  Object.assign(c.style, { width: w * zoom + 'px', height: h * zoom + 'px' })
  return c.getContext('2d')!
}

const row = main.appendChild(document.createElement('section'))
row.innerHTML = '<h2>Size lineup, as big as in the game</h2><p>Bumblebee, the 8 Marsh prey from weakest to strongest, then the dragonfly.</p>'
const LW = 420, LH = 56, line = canvas(row, LW, LH, 3), names = row.appendChild(document.createElement('div'))
names.className = 'names'
const SPOTS = [22, 56, 92, 128, 166, 206, 246, 288, 334]
names.innerHTML = ['Bumblebee', ...BUGS.map(b => b[0]), 'Dragonfly'].map((n, i) => `<span style="left:${(i < 9 ? SPOTS[i] : 388) * 3}px">${n}</span>`).join('')

const grid = main.appendChild(document.createElement('div'))
grid.className = 'grid'
const CW = 104, CH = 60, ZW = 52, ZH = 28
const cards = BUGS.map(([name, , , , about], i) => {
  const card = grid.appendChild(document.createElement('section'))
  card.innerHTML = `<h2><b>${i + 1}</b>${name}</h2><p>${about}</p>`
  return [canvas(card, CW, CH, 3), canvas(card, ZW, ZH, 6)]
})

function frame(ms: number) {
  const t = ms / 1000, n = DF.flapFrames
  line.drawImage(art, 150, 130, LW, LH, 0, 0, LW, LH)
  const all: [Make, number][] = [[SHAPES.bumblebee, 14], ...BUGS.map(b => [b[1], b[2]] as [Make, number])]
  all.forEach(([make, beat], i) => bug(line, make, SPOTS[i], 40, 16, 0, flap(t, beat, i), t, true))
  const [fly, shade] = wear('azure')(DF.headings / 4, Math.floor(t * FLY.beat * n) % n), half = fly.width >> 1
  line.drawImage(shade, 388 - half + 7, 40 - half)
  all.forEach(([make, beat], i) => bug(line, make, SPOTS[i], 40, 16, 0, flap(t, beat, i), t))
  line.drawImage(fly, 388 - half, 40 - 11 - half)
  BUGS.forEach(([, make, beat, lands], i) => {
    const [g, z] = cards[i], a = t * .5 + i, x = 58 + Math.cos(a) * 26, y = 36 + Math.sin(a) * 13, ang = a + Math.PI / 2, f = flap(t, beat, i)
    g.drawImage(art, 128, 140, CW, CH, 0, 0, CW, CH)
    if (lands) bug(g, make, 16, 25, 0, -.5, .3, t)
    bug(g, make, x, y + 11, 16, ang, f, t, true)
    bug(g, make, x, y + 11, 16, ang, f, t)
    z.fillStyle = LOOK.grass[1]
    z.fillRect(0, 0, ZW / 2, ZH)
    z.fillStyle = LOOK.water[1]
    z.fillRect(ZW / 2, 0, ZW / 2, ZH)
    bug(z, make, 13, 14, 0, 0, f, t)
    bug(z, make, 39, 14, 0, 0, f, t)
  })
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
