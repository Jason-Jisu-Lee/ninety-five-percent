import { DF } from '../data/dragonfly/body'
import { FLY } from '../data/dragonfly/flight'
import { FOREST as C, UI } from '../data/look/palette'
import { bar, LIFE } from '../ui/parts/bar'
import { text } from '../ui/text/text'
import { INK } from '../world/creatures/strokes'
import { wear } from '../world/dragonfly/sprite/sheet'
import { marsh } from '../world/place/marsh'
import { KINDS, type Kind } from './kinds'
import { bug, canvas, tint } from './paint'

const HP = 7, FW = 100, FH = 66, ZW = 60, ZH = 58, FX = 34, FY = 52, H = 15, DUR = .4, AT = .3, RED = '#e04a3a'
const HITS: [name: string, about: string][] = [
  ['Now in the game', 'Shakes 1 pixel for 0.15 s'],
  ['Red flash', 'Turns red for 0.1 s'],
  ['White flash, health chip', 'Turns white for 0.06 s. The lost health shows white, then drains'],
  ['Spark, knockback', 'A small spark where it was hit. Pushed back 1 pixel'],
  ['Red flash, knockback, health chip', '2, 3 and 4 together, without the spark'],
]
const IMPACT = { sting: .45, twist: .45, kick: .4, thrash: .15 }, SWING = 1.9

const art = marsh(5).art, main = document.querySelector('main')!
const ease = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 2
const ramp = (u: number, a: number, b: number, c: number, d: number) => u < a || u > d ? 0 : u < b ? (u - a) / (b - a) : u < c ? 1 : 1 - (u - c) / (d - c)

function strike(k: Kind, u: number, side: number) {
  if (u >= 1) return { th: 0, d: 0, w: 0, sting: false, flare: false }
  if (k.attack === 'sting') return { th: side * .35 * ramp(u, 0, .35, .4, .45), d: u < .35 ? 2 * u / .35 : u < .45 ? 2 - 5 * (u - .35) / .1 : u < .6 ? -3 : -3 * (1 - (u - .6) / .4), w: 0, sting: u > .4 && u < .7, flare: false }
  if (k.attack === 'kick') return { th: 0, d: 2 * ramp(u, .3, .4, .55, 1), w: ramp(u, .3, .4, .55, 1), sting: false, flare: false }
  if (k.attack === 'thrash') return { th: side * .6 * Math.sin(u * 4 * Math.PI) * (1 - u), d: 0, w: 0, sting: false, flare: true }
  const th = u < .35 ? -.3 * u / .35 : u < .45 ? -.3 + (SWING + .3) * ease((u - .35) / .1) : u < .6 ? SWING : SWING * (1 - ease((u - .6) / .4))
  return { th: side * th, d: 0, w: ramp(u, .36, .44, .6, .7), sting: false, flare: false }
}

function spark(g: CanvasRenderingContext2D, x: number, y: number, s: number) {
  const r = s < .05 ? 2 : 3, rays = s < .05 ? [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [r, r], [-r, r], [r, -r], [-r, -r]] : [[r, r], [-r, r], [r, -r], [-r, -r], [r - 1, r - 1], [1 - r, r - 1], [r - 1, 1 - r], [1 - r, 1 - r]]
  g.fillStyle = s < .05 ? C.white : C.pink
  for (const [dx, dy] of rays) g.fillRect(Math.round(x + dx), Math.round(y + dy), 1, 1)
}

function fight(g: CanvasRenderingContext2D, k: Kind, i: number, t: number, o: number) {
  const n = DF.flapFrames, u = ((t - AT) % 1 + 1) % 1 / DUR, side = Math.floor(t - AT) & 1 ? 1 : -1, hit = t - AT - IMPACT[k.attack] * DUR
  const count = Math.floor(hit) + 1, s = (hit % 1 + 1) % 1, health = HP - count % HP, prev = count % HP === 0 ? health : health + 1
  const p = strike(k, u, side), rx = FX + DF.mouth * DF.scale, dir = [Math.cos(p.th), Math.sin(p.th)], cx = rx + (k.rear + p.d) * dir[0], cy = FY + (k.rear + p.d) * dir[1]
  const flash = t % 1 < .1, pose = p.flare ? [[1, false]] as [number, boolean][] : k.flap(t, i)
  const [spr, sh] = wear('azure')(DF.headings / 4, Math.floor(t * FLY.beat * n) % n, t % 1 < .45 ? 2 : 1), half = spr.width >> 1
  const left = .15 - s, dx = o === 0 ? left > 0 ? (left * 40 & 1 || -1) : 0 : (o === 3 || o === 4) && s < .1 ? -1 : 0, x = FX + dx, y = Math.round(FY - H * .7)
  g.drawImage(art, 330, 124, FW, FH, 0, 0, FW, FH)
  bug(g, k.make, cx, cy, H, p.th, pose, t, { shadow: true, k: p.w })
  g.drawImage(sh, Math.round(FX + H * .45) - half, FY - half)
  g.drawImage(spr, x - half, y - half)
  if ((o === 1 || o === 4) && s < .1) {
    g.globalAlpha = .55
    g.drawImage(tint(spr, RED), x - half, y - half)
    g.globalAlpha = 1
  }
  if (o === 2 && s < .06) g.drawImage(tint(spr, C.white), x - half, y - half)
  bug(g, k.make, cx, cy, H, p.th, pose, t, { white: flash, k: p.w })
  if (p.sting) {
    for (let j = 1; j <= 4; j++) {
      g.fillStyle = j === 4 ? C.white : INK
      g.fillRect(Math.round(cx - (k.rear + j) * dir[0]), Math.round(cy - (k.rear + j) * dir[1] - H * .7), 1, 1)
    }
  }
  if (o === 3 && s < .12) {
    const reach = k.rear + k.front, at = k.attack === 'twist' ? [rx + reach * Math.cos(side * SWING), FY + reach * Math.sin(side * SWING)] : k.attack === 'thrash' ? [rx - 3, FY + side * 3] : [rx - 2, FY]
    spark(g, at[0], at[1] - H * .7, s)
  }
  bar(g, Math.round(cx), y - 9, 1 - Math.floor(t) % 6 / 6, LIFE, UI.foe)
  if (health < HP) {
    bar(g, x, y - 26, health / HP, LIFE, UI.ally)
    if ((o === 2 || o === 4) && prev > health) {
      const from = Math.ceil(LIFE * health / HP), w = Math.ceil(LIFE * prev / HP) - from, keep = s < .15 ? 1 : Math.max(0, 1 - (s - .15) / .4)
      g.fillStyle = C.white
      g.fillRect(x - LIFE / 2 + from, y - 26, Math.round(w * keep), 2)
    }
  }
  bar(g, x, y - 23, .8, 18, UI.vigor)
  if (t % 1 < .7) text(g, '1', Math.round(cx), Math.round(y - 10 - t % 1 * 22), UI.text, 'c', UI.panel)
  if (s < .7 && count > 0) text(g, '-1', FX, Math.round(y - 33 - s * 22), C.pink, 'c', UI.panel)
}

function card(into: Element, title: string, about: string) {
  const sec = into.appendChild(document.createElement('section'))
  sec.innerHTML = `<h2>${title}</h2><p>${about}</p>`
  return [canvas(sec, FW, FH, 3), canvas(sec, ZW, ZH, 5)]
}

const hornet = KINDS.findIndex(k => k.name === 'Hornet')
main.insertAdjacentHTML('beforeend', '<section><h2>Getting hit: 5 options</h2><p>Each shows a Hornet held by the dragonfly. All also show the pink -1 and the health bar, as in the game now.</p></section>')
const optGrid = main.appendChild(document.createElement('div'))
optGrid.className = 'grid'
const opts = HITS.map(([name, about], o) => card(optGrid, `<b>${o + 1}</b>${name}`, about))

main.insertAdjacentHTML('beforeend', '<section><h2>The 9 fights</h2><p>Every prey deals 1 damage once a second. The dragonfly has 7 health and bites once a second.</p></section>')
const pick = main.appendChild(document.createElement('nav'))
let chosen = 0
pick.innerHTML = 'Getting hit, option: ' + HITS.map((_, o) => `<button data-o="${o}">${o + 1}</button>`).join('')
const buttons = [...pick.querySelectorAll('button')]
const choose = (o: number) => (chosen = o, buttons.forEach((b, j) => b.classList.toggle('on', j === o)))
buttons.forEach((b, o) => b.onclick = () => choose(o))
choose(0)
const fightGrid = main.appendChild(document.createElement('div'))
fightGrid.className = 'grid'
const fights = KINDS.map(k => card(fightGrid, k.name, k.about))

function draw([g, z]: CanvasRenderingContext2D[], k: Kind, i: number, t: number, o: number) {
  fight(g, k, i, t, o)
  z.drawImage(g.canvas, FX - 22, 0, ZW, ZH, 0, 0, ZW, ZH)
}

const still = new URLSearchParams(location.search).get('t')

function frame(ms: number) {
  const t = still ? +still : ms / 1000
  opts.forEach((c, o) => draw(c, KINDS[hornet], hornet, t, o))
  fights.forEach((c, i) => draw(c, KINDS[i], i, t, chosen))
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
