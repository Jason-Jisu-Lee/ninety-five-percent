import { hash } from '../core/math/noise'
import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { H, W } from '../data/look/screen'
import { SHAPES } from '../world/creatures/shapes'
import { wear } from '../world/dragonfly/sprite/sheet'
import { marsh } from '../world/place/marsh'
import { KINDS } from './kinds'
import { bug, type Pose } from './paint'

type Style = { name: string; about: string; ramp: string[]; clump: number; long: number; gaps: number }

const STYLES: Style[] = [
  { name: 'Marsh oak', about: 'Deep greens, round leaf clumps. Closest to the tree in your picture', ramp: ['#16382a', '#235538', '#3a7a44', '#6fa556'], clump: 10, long: 1, gaps: 0 },
  { name: 'Willow', about: 'Olive and yellow, like the reeds. Leaves hang in long strands away from the trunk', ramp: ['#2f3a1c', '#4f5e28', '#7c8436', '#bdb558'], clump: 9, long: 2.6, gaps: 0 },
  { name: 'Alder', about: 'Darker, cooler green with small leaf clumps and gaps at the rim that show the ground', ramp: ['#102e2a', '#1a463a', '#2c6648', '#56905c'], clump: 7, long: 1, gaps: .2 },
]
const LOBES = [[.5, .19, .25], [.24, .3, .21], [.77, .31, .21], [.13, .55, .2], [.5, .48, .25], [.87, .57, .2], [.3, .78, .23], [.56, .83, .21], [.8, .8, .2]].map(([x, y, r]) => [.5 + (x - .5) * .8, .5 + (y - .5) * .8, r * .8])
const SIZE = 500, R = SIZE / 2, AT = [-6 - R, 176 - R], SIT: Pose = [[.3, false]]
const art = marsh(47).art, main = document.querySelector('main')!
const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))

function canopy(S: Style) {
  const c = document.createElement('canvas')
  c.width = c.height = SIZE
  const g = c.getContext('2d')!, img = g.createImageData(SIZE, SIZE), cols = S.ramp.map(rgb), step = S.clump
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    let v = 0, inside = -1
    for (const [lx, ly, lr] of LOBES) {
      const r = lr * SIZE, dx = (x - lx * SIZE) / r, dy = (y - ly * SIZE) / r, d = dx * dx + dy * dy
      if (d >= 1) continue
      inside = Math.max(inside, 1 - d)
      v = 2.9 - 1.25 * (dx * .45 + dy * .9) - 1.4 * Math.max(0, d - .55) / .45
    }
    if (inside < 0) continue
    const rx = x - R, ry = y - R, rl = Math.hypot(rx, ry) || 1, ux = rx / rl, uy = ry / rl, cx = Math.floor(x / step), cy = Math.floor(y / step)
    let best = 9, lit = 0
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const px = (cx + i + hash(cx + i, cy + j, 3)) * step, py = (cy + j + hash(cx + i, cy + j, 7)) * step, ex = x - px, ey = y - py
      const along = ex * ux + ey * uy, across = ey * ux - ex * uy, d = Math.hypot(along / S.long, across) / (step * .8)
      if (d < best) [best, lit] = [d, -(ex + ey) / step * .35]
    }
    const bump = Math.max(0, 1 - best)
    if (inside + (bump - .5) * .3 < .04 || bump < S.gaps && inside < .4) continue
    const tone = Math.min(3, Math.max(0, Math.round(v + (bump - .5) * 1.5 + lit) - 1)), k = (y * SIZE + x) * 4
    img.data.set([...cols[tone], 255], k)
  }
  g.putImageData(img, 0, 0)
  const shade = document.createElement('canvas')
  shade.width = shade.height = SIZE
  const sg = shade.getContext('2d')!
  sg.drawImage(c, 0, 0)
  sg.globalCompositeOperation = 'source-in'
  sg.fillStyle = '#0c1f1a'
  sg.fillRect(0, 0, SIZE, SIZE)
  return [c, shade]
}

const stag = KINDS.find(k => k.name === 'Stag beetle')!, mantis = KINDS.find(k => k.name === 'Mantis')!
const scenes = STYLES.map((S, i) => {
  const sec = main.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2><b>${i + 1}</b>${S.name}</h2><p>${S.about}</p>`
  const c = sec.appendChild(document.createElement('canvas'))
  Object.assign(c, { width: W, height: H })
  return { g: c.getContext('2d')!, tree: canopy(S) }
})

function units(g: CanvasRenderingContext2D, t: number, shadow: boolean) {
  const n = DF.flapFrames, a = t * .45, fx = 150 + Math.cos(a) * 120, fy = 190 + Math.sin(a) * 100, ang = a + Math.PI / 2
  const head = (Math.round((ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings + DF.headings) % DF.headings
  const [fly, shade] = wear('azure')(head, Math.floor(t * FLY.beat * n) % n), half = fly.width >> 1
  const w = Math.sin(t * .35) * 80, dir = Math.cos(t * .35) > 0 ? 0 : Math.PI, b = t * .8
  if (shadow) g.drawImage(shade, Math.round(fx + 7) - half, Math.round(fy) - half)
  bug(g, stag.make, 110 + w, 250, 0, dir, SIT, t, { shadow, g: Math.sin(t * 10) })
  bug(g, mantis.make, 90, 130 + w * .4, 0, Math.cos(t * .35) > 0 ? Math.PI / 2 : -Math.PI / 2, SIT, t, { shadow, g: Math.sin(t * 10) })
  bug(g, SHAPES.wasp, 120 + Math.cos(b) * 70, 80 + Math.sin(b) * 40, 16, b + Math.PI / 2, KINDS[3].flap(t, 3), t, { shadow })
  if (!shadow) g.drawImage(fly, Math.round(fx) - half, Math.round(fy - 11) - half)
}

function frame(ms: number) {
  const t = ms / 1000
  for (const { g, tree: [leaves, shade] } of scenes) {
    g.globalAlpha = 1
    g.drawImage(art, 0, 0)
    g.globalAlpha = .4
    g.drawImage(shade, AT[0] + 9, AT[1] + 12)
    g.globalAlpha = 1
    units(g, t, true)
    units(g, t, false)
    g.drawImage(leaves, AT[0], AT[1])
    g.globalAlpha = .5
    units(g, t, false)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
