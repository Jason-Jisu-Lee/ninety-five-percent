import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { MARSH as LOOK } from '../data/place/looks'
import { wear } from '../world/dragonfly/sprite/sheet'
import { marsh } from '../world/place/marsh'
import { KINDS, type Kind } from './kinds'
import { build, PLANS } from './maps'
import { bug, canvas } from './paint'

const art = marsh(5).art, mud = build(PLANS[2]).place.art, main = document.querySelector('main')!, BUGS = KINDS.slice(1)
const SIT: [number, boolean][] = [[.3, false]]

const LW = 420, LH = 56, SPOTS = [22, 56, 92, 128, 166, 206, 246, 288, 334]
const top = main.appendChild(document.createElement('section'))
top.innerHTML = '<h2>Wing flap per insect, as big as in the game</h2>' + KINDS.map(k => `<p><b class="g">${k.name}:</b> ${k.rate === 'as before' ? 'fast flick, as before' : 'smooth flap, ' + k.rate}</p>`).join('')
const lineup = canvas(top, LW, LH, 3), names = top.appendChild(document.createElement('div'))
names.className = 'names'
names.innerHTML = [...KINDS.map(k => k.name), 'Dragonfly'].map((n, i) => `<span style="left:${(i < 9 ? SPOTS[i] : 388) * 3}px">${n}</span>`).join('')

const head = main.appendChild(document.createElement('section'))
head.innerHTML = '<h2>The 8 drawings</h2><p>Mantis, Stag beetle and Rhinoceros beetle live on the ground: they walk, take off now and then, fly a loop and land.</p><p>Under each card: sitting on grass, then flying over water, 2 times bigger.</p>'
const grid = main.appendChild(document.createElement('div'))
grid.className = 'grid'
const CW = 104, CH = 60, ZW = 52, ZH = 28
const cards = BUGS.map(({ name, about }, i) => {
  const card = grid.appendChild(document.createElement('section'))
  card.innerHTML = `<h2><b>${i + 1}</b>${name}</h2><p>${about}</p>`
  return [canvas(card, CW, CH, 3), canvas(card, ZW, ZH, 6)]
})

const A = [22, 40], B = [46, 38], P1 = [120, 0], P2 = [118, 70]
const bez = (s: number, i: number) => (1 - s) ** 3 * B[i] + 3 * (1 - s) ** 2 * s * P1[i] + 3 * (1 - s) * s * s * P2[i] + s ** 3 * A[i]
const ease = (x: number) => x * x * (3 - 2 * x)

function life(k: Kind, i: number, t: number) {
  const p = t % 10, walk = k.name === 'Mantis' ? Math.min(1, p / 2) : Math.min(1, p / 4)
  if (p < 4) {
    const sway = k.name === 'Mantis' && p > 2 ? .18 * Math.sin(p * 4) : 0
    return { x: A[0] + (B[0] - A[0]) * walk, y: A[1] + (B[1] - A[1]) * walk, h: 0, ang: sway, pose: SIT, g: walk < 1 ? Math.sin(p * 2 * Math.PI * 1.6) : 0 }
  }
  if (p < 8.6) {
    const s = (p - 4) / 4.6, h = 16 * Math.min(ease(Math.min(1, s / .14)), ease(Math.min(1, (1 - s) / .14))), d = .001
    return { x: bez(s, 0), y: bez(s, 1), h, ang: Math.atan2(bez(s + d, 1) - bez(s, 1), bez(s + d, 0) - bez(s, 0)), pose: h < 1 ? SIT : k.flap(t, i), g: 0 }
  }
  const land = Math.atan2(A[1] - P2[1], A[0] - P2[0]), turn = ease(Math.min(1, (p - 8.6) / 1.2))
  return { x: A[0], y: A[1], h: 0, ang: land * (1 - turn), pose: SIT, g: turn < 1 ? Math.sin(p * 2 * Math.PI * 1.6) * .6 : 0 }
}

function frame(ms: number) {
  const t = ms / 1000, n = DF.flapFrames
  const [fly, shade] = wear('azure')(DF.headings / 4, Math.floor(t * FLY.beat * n) % n), half = fly.width >> 1
  lineup.drawImage(art, 150, 130, LW, LH, 0, 0, LW, LH)
  KINDS.forEach((k, i) => bug(lineup, k.make, SPOTS[i], 40, 16, 0, k.flap(t, i), t, { shadow: true }))
  lineup.drawImage(shade, 388 - half + 7, 40 - half)
  KINDS.forEach((k, i) => bug(lineup, k.make, SPOTS[i], 40, 16, 0, k.flap(t, i), t))
  lineup.drawImage(fly, 388 - half, 40 - 11 - half)
  BUGS.forEach((k, j) => {
    const i = j + 1, [g, z] = cards[j]
    if (k.ground) {
      const m = life(k, i, t)
      g.drawImage(mud, 196, 104, CW, CH, 0, 0, CW, CH)
      bug(g, k.make, m.x, m.y, m.h, m.ang, m.pose, t, { shadow: true, g: m.g })
      bug(g, k.make, m.x, m.y, m.h, m.ang, m.pose, t, { g: m.g })
    } else {
      const a = t * .5 + i, x = 58 + Math.cos(a) * 26, y = 36 + Math.sin(a) * 13, ang = a + Math.PI / 2, pose = k.flap(t, i)
      g.drawImage(art, 128, 140, CW, CH, 0, 0, CW, CH)
      if (k.lands) bug(g, k.make, 16, 25, 0, -.5, SIT, t)
      bug(g, k.make, x, y + 11, 16, ang, pose, t, { shadow: true })
      bug(g, k.make, x, y + 11, 16, ang, pose, t)
    }
    z.fillStyle = LOOK.grass[1]
    z.fillRect(0, 0, ZW / 2, ZH)
    z.fillStyle = LOOK.water[1]
    z.fillRect(ZW / 2, 0, ZW / 2, ZH)
    bug(z, k.make, 13, 14, 0, 0, SIT, t, { g: k.ground ? Math.sin(t * 2 * Math.PI * 1.6) : 0 })
    bug(z, k.make, 39, 14, 0, 0, k.flap(t, i), t)
  })
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
