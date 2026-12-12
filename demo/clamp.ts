import { num } from '../core/math/num'
import { own, save } from '../core/save/save'
import { ctx, mk } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { CLAMP, FIGHT } from '../data/dragonfly/fight'
import { FLY } from '../data/dragonfly/flight'
import { PREY } from '../data/enemies/enemies'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { marks } from '../ui/parts/marks'
import { drawPrey } from '../world/creatures/draw'
import type { Prey } from '../world/creatures/prey'
import { span } from '../world/creatures/span'
import { jaws } from '../world/dragonfly/jaws'
import { wear } from '../world/dragonfly/sprite/sheet'
import { effects } from '../world/game/effects'
import { place } from '../world/place/place'

const NAMES = ['Crab shell crack (in the game now)', 'Crab claw strike', 'Monster bite', 'Quick bone snap', 'Celery crunch', 'Your synth crunch #1']
const files = import.meta.glob<string>('./sounds/*.wav', { eager: true, import: 'default' })
const SW = 96, SH = 64, FX = 36, MID = 32, STEP = 1 / 60, CYCLE = 44, SHUT = Math.round(CLAMP.shut / STEP), kind = 'ladybug' as Prey['kind'], k = PREY[kind], EX = Math.round(FX + DF.mouth * DF.scale + k.len / 2)
const foe = { kind, x: EX, y: MID + FLY.height * .7, h: FLY.height, ang: 0, hp: k.hp, wings: true, flash: 0, seed: .3 } as Prey, ring = span(foe), fx = effects(), g = ctx(mk(SW, SH))
const nav = document.querySelector('nav')!, slow = document.querySelector('#slow')!, sounds = NAMES.map((_, i) => new Audio(files[`./sounds/${i + 1}.wav`]))
const play = () => (sounds[pick].currentTime = 0, sounds[pick].play().catch(() => {}))
const buttons = NAMES.map((name, i) => {
  const b = nav.appendChild(document.createElement('button'))
  b.innerHTML = `<b>${i + 1}</b>${name}`
  b.onclick = () => (choose(i), play())
  return b
})
const choose = (i: number) => buttons.forEach((b, j) => b.classList.toggle('on', j === (pick = i)))
let n = 0, t = 0, since = 9, acc = 0, pick = 0, last = performance.now()

function fit() {
  const s = Math.max(1, Math.floor(Math.min((innerWidth - 40) / SW, (innerHeight - nav.offsetHeight - 60) / SH)))
  Object.assign(g.canvas.style, { width: SW * s + 'px', height: SH * s + 'px' })
}

function step() {
  n++
  t += STEP
  since += STEP
  foe.flash -= STEP
  fx.step(STEP)
  if (n % CYCLE !== SHUT) return
  [foe.flash, since] = [.1, 0]
  fx.hit(EX, MID - 10, num(own('power') * 2))
  play()
}

function draw() {
  const frames = DF.flapFrames, [fly, shade] = wear(save.color)(DF.headings / 4, Math.floor(t * FLY.beat * frames * 1.3) % frames, 1 + +(since < FIGHT.bite * .45)), half = fly.width >> 1
  g.drawImage(place().art, (W - SW) / 2, (H - SH) / 2, SW, SH, 0, 0, SW, SH)
  drawPrey(g, foe, t, true)
  g.drawImage(shade, Math.round(FX + FLY.height * .45) - half, Math.round(MID + FLY.height * .7) - half)
  drawPrey(g, foe, t)
  marks(g, EX, MID, ring, UI.foe)
  g.drawImage(fly, FX - half, MID - half)
  jaws(g, FX, MID, DF.headings / 4, (n % CYCLE) * STEP)
  fx.numbers(g)
}

document.querySelector('main')!.appendChild(g.canvas)
choose(0)
fit()
addEventListener('resize', fit)
slow.addEventListener('click', () => slow.classList.toggle('on'))
requestAnimationFrame(function loop(now) {
  acc += Math.min(.1, (now - last) / 1000) * (slow.classList.contains('on') ? .25 : 1)
  last = now
  while (acc >= STEP) acc -= STEP, step()
  draw()
  requestAnimationFrame(loop)
})
