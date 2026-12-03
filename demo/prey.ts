import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { MARSH as LOOK } from '../data/place/looks'
import { wear } from '../world/dragonfly/sprite/sheet'
import { marsh } from '../world/place/marsh'
import { FLAPS, KINDS } from './kinds'
import { bug, canvas } from './paint'

const art = marsh(5).art, main = document.querySelector('main')!, BUGS = KINDS.slice(1)

const LW = 420, LH = 56, SPOTS = [22, 56, 92, 128, 166, 206, 246, 288, 334]
const top = main.appendChild(document.createElement('section'))
top.innerHTML = '<h2>Wing flap per insect, as big as in the game</h2>' + FLAPS.map(([how, who]) => `<p><b class="g">${how}:</b> ${who}</p>`).join('')
const lineup = canvas(top, LW, LH, 3), names = top.appendChild(document.createElement('div'))
names.className = 'names'
names.innerHTML = [...KINDS.map(k => k.name), 'Dragonfly'].map((n, i) => `<span style="left:${(i < 9 ? SPOTS[i] : 388) * 3}px">${n}</span>`).join('')

const head = main.appendChild(document.createElement('section'))
head.innerHTML = '<h2>The 8 drawings</h2>'
const grid = main.appendChild(document.createElement('div'))
grid.className = 'grid'
const CW = 104, CH = 60, ZW = 52, ZH = 28
const cards = BUGS.map(({ name, about }, i) => {
  const card = grid.appendChild(document.createElement('section'))
  card.innerHTML = `<h2><b>${i + 1}</b>${name}</h2><p>${about}</p>`
  return [canvas(card, CW, CH, 3), canvas(card, ZW, ZH, 6)]
})

function frame(ms: number) {
  const t = ms / 1000, n = DF.flapFrames
  const [fly, shade] = wear('azure')(DF.headings / 4, Math.floor(t * FLY.beat * n) % n), half = fly.width >> 1
  lineup.drawImage(art, 150, 130, LW, LH, 0, 0, LW, LH)
  KINDS.forEach((k, i) => bug(lineup, k.make, SPOTS[i], 40, 16, 0, k.flap(t, i), t, { shadow: true }))
  lineup.drawImage(shade, 388 - half + 7, 40 - half)
  KINDS.forEach((k, i) => bug(lineup, k.make, SPOTS[i], 40, 16, 0, k.flap(t, i), t))
  lineup.drawImage(fly, 388 - half, 40 - 11 - half)
  BUGS.forEach((k, i) => {
    const [g, z] = cards[i], a = t * .5 + i, x = 58 + Math.cos(a) * 26, y = 36 + Math.sin(a) * 13, ang = a + Math.PI / 2, pose = k.flap(t, i)
    g.drawImage(art, 128, 140, CW, CH, 0, 0, CW, CH)
    if (k.lands) bug(g, k.make, 16, 25, 0, -.5, [[.3, false]], t)
    bug(g, k.make, x, y + 11, 16, ang, pose, t, { shadow: true })
    bug(g, k.make, x, y + 11, 16, ang, pose, t)
    z.fillStyle = LOOK.grass[1]
    z.fillRect(0, 0, ZW / 2, ZH)
    z.fillStyle = LOOK.water[1]
    z.fillRect(ZW / 2, 0, ZW / 2, ZH)
    bug(z, k.make, 13, 14, 0, 0, pose, t)
    bug(z, k.make, 39, 14, 0, 0, pose, t)
  })
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
