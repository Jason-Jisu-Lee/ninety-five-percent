import crunch from '../assets/audio/effects/crunch.wav'
import { num } from '../core/math/num'
import { own, save } from '../core/save/save'
import { ctx, mk } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { FIGHT } from '../data/dragonfly/fight'
import { FLY } from '../data/dragonfly/flight'
import { PREY } from '../data/enemies/enemies'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { marks } from '../ui/parts/marks'
import { drawPrey } from '../world/creatures/draw'
import type { Prey } from '../world/creatures/prey'
import { span } from '../world/creatures/span'
import { wear } from '../world/dragonfly/sprite/sheet'
import { effects } from '../world/game/effects'
import { place } from '../world/place/place'
import { CYCLE, HIT, jaws, LOOKS } from './jaws'

const SW = 96, SH = 64, FX = 36, MID = 32, STEP = 1 / 60, BITE = Math.round(FX + DF.mouth * DF.scale), kind = 'ladybug' as Prey['kind'], k = PREY[kind], EX = Math.round(BITE + k.len / 2)
const foe = { kind, x: EX, y: MID + FLY.height * .7, h: FLY.height, ang: 0, hp: k.hp, wings: true, flash: 0, seed: .3 } as Prey, ring = span(foe), fx = effects(), sound = new Audio(crunch)
const grid = document.querySelector('main')!, slow = document.querySelector('button')!
const cells = LOOKS.map((look, i) => {
  const sec = grid.appendChild(document.createElement('section')), g = ctx(mk(SW, SH))
  sec.innerHTML = `<h2><b>${i + 1}</b>${look.name}</h2>`
  sec.appendChild(g.canvas)
  return g
})
let n = 0, t = 0, since = 9, acc = 0, live = false, last = performance.now()

function fit() {
  const s = Math.max(1, Math.floor(Math.min((innerWidth - 60) / (SW * 2), (innerHeight - 140) / (SH * 2))))
  cells.forEach(g => Object.assign(g.canvas.style, { width: SW * s + 'px', height: SH * s + 'px' }))
}

function step() {
  n++
  t += STEP
  since += STEP
  foe.flash -= STEP
  fx.step(STEP)
  if (n % CYCLE !== HIT) return
  [foe.flash, since] = [.1, 0]
  fx.hit(EX, MID - 10, num(own('power') * 2))
  if (live) sound.currentTime = 0, sound.play().catch(() => {})
}

function draw() {
  const frames = DF.flapFrames, [fly, shade] = wear(save.color)(DF.headings / 4, Math.floor(t * FLY.beat * frames * 1.3) % frames, 1 + +(since < FIGHT.bite * .45)), half = fly.width >> 1
  cells.forEach((g, i) => {
    g.drawImage(place().art, (W - SW) / 2, (H - SH) / 2, SW, SH, 0, 0, SW, SH)
    drawPrey(g, foe, t, true)
    g.drawImage(shade, Math.round(FX + FLY.height * .45) - half, Math.round(MID + FLY.height * .7) - half)
    drawPrey(g, foe, t)
    marks(g, EX, MID, ring, UI.foe)
    g.drawImage(fly, FX - half, MID - half)
    jaws(g, i, n % CYCLE, BITE - 1, MID)
    fx.numbers(g)
  })
}

fit()
addEventListener('resize', fit)
addEventListener('pointerdown', () => live = true)
slow.onclick = () => slow.classList.toggle('on')
requestAnimationFrame(function loop(now) {
  acc += Math.min(.1, (now - last) / 1000) * (slow.classList.contains('on') ? .25 : 1)
  last = now
  while (acc >= STEP) acc -= STEP, step()
  draw()
  requestAnimationFrame(loop)
})
