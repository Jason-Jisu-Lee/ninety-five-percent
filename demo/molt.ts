import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { save } from '../core/save/save'
import { DF } from '../data/dragonfly/body'
import { WING } from '../data/dragonfly/colors'
import { FLY } from '../data/dragonfly/flight'
import { UI } from '../data/look/palette'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place } from '../world/place/place'
import { text } from '../ui/text/text'

type Fly = { x: number; y: number; heading: number; phase: number }
type Bit = { x: number; y: number; vx: number; vy: number; life: number; col: string }
type Look = { name: string; say: string; draw: (g: Ctx, t: number, u: number, count: number) => void }

const CW = 150, CH = 90, Z = 3, OX = 246, OY = 140, CYCLE = 4.5, AT = 1.2, MOLTS = 10, n = DF.flapFrames, HUSK = '#c8a66a', HIGH = 1.08
const FLIES: Fly[] = [{ x: 52, y: 56, heading: 8, phase: 0 }, { x: 102, y: 46, heading: 24, phase: .37 }]
const tints = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>()

const ease = (v: number) => 1 - (1 - Math.min(1, Math.max(0, v))) ** 3
const frame = (t: number, f: Fly, rate = 1) => Math.floor((t + f.phase) * FLY.beat * n * rate) % n
const bob = (t: number, f: Fly) => Math.sin((t + f.phase) * 2.1) * FLY.bob

function tint(src: HTMLCanvasElement, col: string, a: number) {
  const key = col + Math.round(a * 20), all = tints.get(src) ?? new Map(), hit = all.get(key)
  if (hit) return hit
  const c = ctx(mk(src.width, src.height))
  c.drawImage(src, 0, 0)
  c.globalCompositeOperation = 'source-atop'
  c.globalAlpha = Math.round(a * 20) / 20
  c.fillStyle = col
  c.fillRect(0, 0, src.width, src.height)
  all.set(key, c.canvas)
  tints.set(src, all)
  return c.canvas
}

const WINGS = new Set(Object.values(WING).map(h => h.toLowerCase())), parts = new WeakMap<HTMLCanvasElement, HTMLCanvasElement[]>()
const hex = (d: Uint8ClampedArray, i: number) => '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('')

function split(src: HTMLCanvasElement) {
  const hit = parts.get(src)
  if (hit) return hit
  const made = [true, false].map(keepWings => {
    const c = ctx(mk(src.width, src.height))
    c.drawImage(src, 0, 0)
    const img = c.getImageData(0, 0, src.width, src.height), d = img.data
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] && WINGS.has(hex(d, i)) !== keepWings) d[i + 3] = 0
    c.putImageData(img, 0, 0)
    return c.canvas
  })
  parts.set(src, made)
  return made
}

const shells = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>()
function shell(src: HTMLCanvasElement) {
  const hit = shells.get(src)
  if (hit) return hit
  const bare = split(src)[1], w = bare.width, h = bare.height, d = ctx(bare).getImageData(0, 0, w, h).data, c = ctx(mk(w, h)), on = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => on(x + a, y + b))
    if (on(x, y)) c.fillStyle = HUSK
    else if (near) c.fillStyle = '#8f6c3e'
    else continue
    c.fillRect(x, y, 1, 1)
  }
  shells.set(src, c.canvas)
  return c.canvas
}

const put = (g: Ctx, img: HTMLCanvasElement, x: number, y: number) => g.drawImage(img, Math.round(x) - (img.width >> 1), Math.round(y) - (img.height >> 1))

function body(g: Ctx, f: Fly, t: number, o: { K?: number; still?: boolean; rate?: number; dx?: number; dy?: number; col?: string; a?: number; shade?: boolean } = {}) {
  const [spr, sh] = wear(save.color, o.K ?? DF.scale)(f.heading, o.still ? n : frame(t, f, o.rate), 0, 0), x = f.x + (o.dx ?? 0), y = f.y + (o.dy ?? 0)
  if (o.shade !== false) put(g, sh, x + FLY.height * .45, y)
  put(g, o.col ? tint(spr, o.col, o.a ?? 1) : spr, x, y - FLY.height * .7 + bob(t, f))
}

function husk(g: Ctx, f: Fly, u: number, K = DF.scale, dx = 0, hold = 0) {
  if (u < 0 || u > 3.4 + hold) return
  const [spr] = wear(save.color, K)(f.heading, n, 0, 0), fall = ease((u - hold) / .7), x = f.x + dx + fall * 2, y = f.y - FLY.height * .7 * (1 - fall) + (u < hold ? bob(0, f) : 0)
  g.globalAlpha = Math.max(0, Math.min(.9, (3.4 + hold - u) / 2.2 * .9))
  put(g, shell(spr), x, y)
  g.globalAlpha = 1
}

function bits(seed: number, count: number, speed: number): Bit[] {
  let s = seed
  const R = () => (s = (s * 9301 + 49297) % 233280) / 233280
  return Array.from({ length: count }, () => {
    const a = R() * Math.PI * 2, v = speed * (.5 + R())
    return { x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, life: .7 + R() * .7, col: R() < .5 ? HUSK : '#efe4c8' }
  })
}
const FLAKES = FLIES.map((_, i) => bits(7 + i * 13, 16, 38))

function flakes(g: Ctx, f: Fly, u: number, list: Bit[]) {
  if (u < 0) return
  for (const b of list) {
    if (u > b.life) continue
    const x = f.x + b.vx * u, y = f.y - FLY.height * .7 + b.vy * u + 30 * u * u
    g.globalAlpha = 1 - u / b.life
    g.fillStyle = b.col
    g.fillRect(Math.round(x), Math.round(y), 1, 1)
  }
  g.globalAlpha = 1
}

function shimmer(g: Ctx, f: Fly, t: number, band: number) {
  const [spr] = wear(save.color, DF.scale)(f.heading, frame(t, f, 2), 0, 0), wings = split(spr)[0], c = spr.height >> 1, x = Math.round(f.x) - (spr.width >> 1), y = Math.round(f.y - FLY.height * .7 + bob(t, f)) - c
  for (const s of [-1, 1]) for (const [k, a] of [[-1, .35], [0, .95], [1, .35]]) {
    const r = c + s * (band + k)
    if (r >= 0 && r < spr.height) g.drawImage(tint(wings, '#ffffff', a), 0, r, spr.width, 1, x, y + r, spr.width, 1)
  }
}

const LOOKS: Look[] = [
  {
    name: 'Shed husk', say: 'A short shiver, one white flash, and the old skin is left behind: a pale husk drops to the water and fades',
    draw(g, t, u) {
      FLIES.forEach(f => husk(g, f, u - .25))
      FLIES.forEach(f => {
        const shake = u >= 0 && u < .25 ? (Math.floor(u * 30) % 2 ? 1 : -1) : 0
        body(g, f, t, { dx: shake, col: u >= .25 && u < .33 ? '#ffffff' : undefined })
      })
    },
  },
  {
    name: 'Emerge', say: 'The old skin dulls and the wings fold; the new dragonfly pulls forward out of it, bright, and the empty husk falls away',
    draw(g, t, u) {
      FLIES.forEach(f => {
        const dir = f.heading === 8 ? 1 : -1, out = u >= .45 ? ease((u - .45) / .45) * 6 : 0, back = u >= 1.2 ? ease((u - 1.2) / 1.2) * 6 : 0
        if (u >= .45) husk(g, f, u - .45, DF.scale, 0, .45)
        if (u >= 0 && u < .45) body(g, f, t, { still: true, col: '#1d2624', a: ease(u / .45) * .55 })
        else body(g, f, t, { dx: dir * (out - back), col: u >= .45 && u < .55 ? '#ffffff' : undefined, a: .7 })
      })
    },
  },
  {
    name: 'Flake burst', say: 'A white flash and a burst of pale skin flakes; the dragonfly swells for a moment and settles back',
    draw(g, t, u) {
      FLIES.forEach((f, i) => {
        const big = u >= 0 && u < .22
        body(g, f, t, { K: big ? DF.scale * HIGH : DF.scale, col: u >= 0 && u < .1 ? '#ffffff' : undefined })
        flakes(g, f, u, FLAKES[i])
      })
    },
  },
  {
    name: 'Wing shimmer', say: 'Wings fold, then open with a bright sheen running from the body out to the wing tips',
    draw(g, t, u) {
      FLIES.forEach(f => {
        const fold = u >= 0 && u < .3
        body(g, f, t, { still: fold, rate: u >= .3 && u < 1.1 ? 2 : 1 })
        if (u >= .3 && u < 1.1) shimmer(g, f, t, 2 + Math.round((u - .3) / .8 * 14))
      })
    },
  },
  {
    name: 'Gold title', say: 'Every dragonfly flashes white together, and "Molt 3" rises in gold at the top, like Objective Complete',
    draw(g, t, u, count) {
      FLIES.forEach(f => body(g, f, t, { col: u >= 0 && u < .12 ? '#ffffff' : undefined }))
      if (u < 0 || u > 1.8) return
      g.globalAlpha = Math.min(1, u / .15, (1.8 - u) / .4)
      text(g, `Molt ${count}`, CW / 2, 20 - Math.round(ease(u / .3) * 4), UI.gold, 'c', UI.panel, 2)
      g.globalAlpha = 1
    },
  },
  {
    name: 'Grow each molt', say: 'Starts the run a size smaller and steps up one size at every molt, leaving a husk; by molt 10 it is a bit bigger than today',
    draw(g, t, u, count) {
      const size = (c: number) => +(1.62 + (2.17 - 1.62) * (c - 1) / (MOLTS - 1)).toFixed(3), now = u >= .25 ? size(count) : size(Math.max(1, count - 1))
      FLIES.forEach(f => husk(g, f, u - .25, size(Math.max(1, count - 1))))
      FLIES.forEach(f => body(g, f, t, { K: now, col: u >= .25 && u < .31 ? '#ffffff' : undefined }))
    },
  },
]

const host = document.querySelector('section')!
const figs = LOOKS.map((look, i) => {
  const fig = host.appendChild(document.createElement('figure')), cv = fig.appendChild(mk(CW * Z, CH * Z)), out = ctx(cv), scene = ctx(mk(CW, CH))
  out.imageSmoothingEnabled = false
  fig.insertAdjacentHTML('beforeend', `<figcaption><b>${i + 1}</b>${look.name} <span></span><i>${look.say}</i></figcaption>`)
  const tag = fig.querySelector('span')!
  return (t: number) => {
    const turn = Math.floor(t / CYCLE), u = t % CYCLE - AT, count = turn % MOLTS + 1
    tag.textContent = `(molt ${count} of ${MOLTS})`
    scene.drawImage(place().art, -OX, -OY)
    look.draw(scene, t, u, count)
    out.drawImage(scene.canvas, 0, 0, cv.width, cv.height)
  }
})

const still = new URLSearchParams(location.search).has('still')
let clock = 0
export const tick = (dt: number) => {
  clock += dt
  figs.forEach(f => f(clock))
}
const run = (now: number) => {
  if (!still) figs.forEach(f => f(now / 1000))
  requestAnimationFrame(run)
}
requestAnimationFrame(run)
Object.assign(window, { moltTick: tick })
