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
type Bug = [name: string, make: Make, lands: boolean, about: string]
type Pose = [f: number, blur: boolean][]

const BUGS: Bug[] = [
  ['Cicada', MARSH.cicada, true, 'Dark body, red eyes, long clear wings'],
  ['Locust', MARSH.locust, true, 'Sand colored, big hind legs, fan wings'],
  ['Wasp', SHAPES.wasp, false, 'Already in the game, unchanged'],
  ['Mantis', MARSH.mantis, true, 'Bright green, folded striking arms'],
  ['Giant water bug', MARSH.waterbug, true, 'Flat and wide, grabbing front legs'],
  ['Hornet', MARSH.hornet, false, 'Thicker than the Wasp, orange head, amber wings'],
  ['Stag beetle', MARSH.stagbeetle, true, 'Dark red-brown, red antler jaws'],
  ['Rhinoceros beetle', MARSH.rhinobeetle, true, 'The biggest, black-brown, forked horn'],
]

const FIXES: [name: string, about: string, pose: (t: number, i: number) => Pose][] = [
  ['Blur', 'Open and folded wings drawn together, every other pixel, like a fast wing blur. Nothing moves on the wings.', () => [[1, true], [.45, true]]],
  ['Slow smooth flap', 'Wings open and close smoothly 3 times a second, through every size in between. No jumps.', (t, i) => [[.725 + .275 * Math.sin(t * 6 * Math.PI + i), false]]],
  ['Still wings', 'Wings held open, like gliding. Only the body moves.', () => [[1, false]]],
]

const art = marsh(5).art, main = document.querySelector('main')!

function bug(g: CanvasRenderingContext2D, make: Make, x: number, y: number, h: number, ang: number, pose: Pose, t: number, shadow = false) {
  const c = Math.cos(ang), s = Math.sin(ang), x0 = x + (shadow ? h * .45 : 0), y0 = y - (shadow ? 0 : h * .7)
  for (const [f, blur] of pose) make((a, w, col, thin = false) => {
    const px = Math.round(x0 + c * a - s * w), py = Math.round(y0 + s * a + c * w)
    if ((shadow || blur) && thin && px + py & 1) return
    g.fillStyle = shadow ? C.deep : col
    g.fillRect(px, py, 1, 1)
  }, f, t)
}

function canvas(into: Element, w: number, h: number, zoom: number) {
  const c = into.appendChild(document.createElement('canvas'))
  Object.assign(c, { width: w, height: h })
  Object.assign(c.style, { width: w * zoom + 'px', height: h * zoom + 'px' })
  return c.getContext('2d')!
}

const LW = 420, LH = 56, SPOTS = [22, 56, 92, 128, 166, 206, 246, 288, 334]
const labels = ['Bumblebee', ...BUGS.map(b => b[0]), 'Dragonfly'].map((n, i) => `<span style="left:${(i < 9 ? SPOTS[i] : 388) * 3}px">${n}</span>`).join('')
const lines = FIXES.map(([name, about], i) => {
  const row = main.appendChild(document.createElement('section'))
  row.innerHTML = `<h2><b>Fix ${i + 1}</b>${name}</h2><p>${about}</p>`
  const g = canvas(row, LW, LH, 3), names = row.appendChild(document.createElement('div'))
  names.className = 'names'
  names.innerHTML = labels
  return g
})

const head = main.appendChild(document.createElement('section'))
head.innerHTML = '<h2>The 8 drawings</h2><p>Wings held open here so each drawing can be judged.</p>'
const grid = main.appendChild(document.createElement('div'))
grid.className = 'grid'
const CW = 104, CH = 60, ZW = 52, ZH = 28, OPEN: Pose = [[1, false]], SIT: Pose = [[.3, false]]
const cards = BUGS.map(([name, , , about], i) => {
  const card = grid.appendChild(document.createElement('section'))
  card.innerHTML = `<h2><b>${i + 1}</b>${name}</h2><p>${about}</p>`
  return [canvas(card, CW, CH, 3), canvas(card, ZW, ZH, 6)]
})

function frame(ms: number) {
  const t = ms / 1000, n = DF.flapFrames, all = [SHAPES.bumblebee, ...BUGS.map(b => b[1])]
  const [fly, shade] = wear('azure')(DF.headings / 4, Math.floor(t * FLY.beat * n) % n), half = fly.width >> 1
  FIXES.forEach(([, , pose], o) => {
    const g = lines[o]
    g.drawImage(art, 150, 130, LW, LH, 0, 0, LW, LH)
    all.forEach((make, i) => bug(g, make, SPOTS[i], 40, 16, 0, pose(t, i), t, true))
    g.drawImage(shade, 388 - half + 7, 40 - half)
    all.forEach((make, i) => bug(g, make, SPOTS[i], 40, 16, 0, pose(t, i), t))
    g.drawImage(fly, 388 - half, 40 - 11 - half)
  })
  BUGS.forEach(([, make, lands], i) => {
    const [g, z] = cards[i], a = t * .5 + i, x = 58 + Math.cos(a) * 26, y = 36 + Math.sin(a) * 13, ang = a + Math.PI / 2
    g.drawImage(art, 128, 140, CW, CH, 0, 0, CW, CH)
    if (lands) bug(g, make, 16, 25, 0, -.5, SIT, t)
    bug(g, make, x, y + 11, 16, ang, OPEN, t, true)
    bug(g, make, x, y + 11, 16, ang, OPEN, t)
    z.fillStyle = LOOK.grass[1]
    z.fillRect(0, 0, ZW / 2, ZH)
    z.fillStyle = LOOK.water[1]
    z.fillRect(ZW / 2, 0, ZW / 2, ZH)
    bug(z, make, 13, 14, 0, 0, OPEN, t)
    bug(z, make, 39, 14, 0, 0, OPEN, t)
  })
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
