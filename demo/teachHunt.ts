import { save } from '../core/save/save'
import type { Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { CLAMP, FIGHT } from '../data/dragonfly/fight'
import { FLY } from '../data/dragonfly/flight'
import { PREY, type Kind } from '../data/enemies/enemies'
import { UI } from '../data/look/palette'
import { bar, LIFE } from '../ui/parts/bar'
import { marks } from '../ui/parts/marks'
import { drawPrey } from '../world/creatures/draw'
import type { Prey } from '../world/creatures/prey'
import { span } from '../world/creatures/span'
import { wear } from '../world/dragonfly/sprite/sheet'
import { effects } from '../world/game/effects'
import { glints } from '../world/place/glints'
import { place } from '../world/place/place'

const K = PREY.butterfly, N = DF.flapFrames, CATCH = 1.5, GLIDE = .6, SLIDE = 10, CHEW = FIGHT.bite * .45, MOUTH = DF.mouth * DF.scale + K.len / 2
const S = [150, 262], B = [372 - MOUTH, 214], C = [(S[0] + B[0]) / 2, B[1]]
const IDLE: [Kind, number, number, number, number, number][] = [['moth', 500, 150, 16, 9, .9], ['mayfly', 230, 170, 24, 8, .6], ['fruitfly', 540, 262, 6, 4, 2.1], ['fruitfly', 548, 258, 5, 5, -2.6], ['fruitfly', 534, 255, 7, 3, 1.7]]
const bug = (kind: Kind, i: number) => ({ kind, x: 0, y: 0, h: PREY[kind].h, ang: 0, hp: PREY[kind].hp, wings: true, flash: 0, seed: i * .37 }) as Prey
const head = (dx: number, dy: number) => (Math.round((Math.atan2(dy, dx) + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings + DF.headings) % DF.headings

export type Hunt = ReturnType<typeof hunt>

export function hunt() {
  const fx = effects(), foe = bug('butterfly', 0), rest = IDLE.map(([k], i) => bug(k, i + 1))
  let t = 0, next = CATCH, cool = 0, since = 9, uses = 0, bites = 0, ago = 9, knock = 9, me = [0, 0, 0, 0]
  const held = () => t >= CATCH, top = () => [Math.round(foe.x), Math.round(foe.y - foe.h * .7)]
  function hit(n: number) {
    const [x, y] = top()
    bites++
    foe.hp -= n
    foe.flash = .1
    since = 0
    fx.hit(x - K.len / 2, y - 10, String(n))
  }
  function pose() {
    const v = Math.min(1, t / CATCH), u = v * v * (2 - v), a = (1 - u) ** 2, b = 2 * (1 - u) * u, w = Math.min(1, Math.max(0, t - CATCH) / GLIDE)
    me = held() ? [B[0] + SLIDE * (1 - (1 - w) ** 2), B[1], FLY.height + Math.sin((t - CATCH) * 2), DF.headings / 4]
      : [a * S[0] + b * C[0] + u * u * B[0], a * S[1] + b * C[1] + u * u * B[1], FLY.height, head((1 - u) * (C[0] - S[0]) + u * (B[0] - C[0]), (1 - u) * (C[1] - S[1]) + u * (B[1] - C[1]))]
    const [x, y, h] = me, d = t - CATCH
    Object.assign(foe, held() ? { x: x + MOUTH, y, h, ang: 0 } : { x: B[0] + MOUTH + Math.sin(d * 1.3) * 3, y: B[1] + Math.sin(d * .9) * 2, h: K.h, ang: -2.4 + Math.sin(t * .8) * .4 })
    IDLE.forEach(([, cx, cy, rx, ry, s], i) => {
      const a = t * s + i
      Object.assign(rest[i], { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, ang: Math.atan2(Math.cos(a) * ry * s, -Math.sin(a) * rx * s) })
    })
  }
  return {
    ready: () => held() && cool <= 0,
    since: () => since,
    uses: () => uses,
    bites: () => bites,
    ago: () => ago,
    knock: () => knock,
    part: () => cool / CLAMP.cool,
    at: top,
    press() {
      if (!held() || cool > 0) return void (knock = 0)
      hit(1 + CLAMP.bonus)
      ;[next, cool, ago] = [t + FIGHT.bite, CLAMP.cool, 0]
      uses++
    },
    step(real: number, rate: number) {
      const dt = real * rate
      ago += real
      knock += real
      t += dt
      since += dt
      cool = Math.max(0, cool - dt)
      foe.flash -= dt
      fx.step(dt)
      pose()
      if (held() && t >= next) next += FIGHT.bite, hit(1)
    },
    draw(g: Ctx) {
      const [x, y, h, d] = me, on = held(), [fly, shade] = wear(save.color)(d, Math.floor(t * FLY.beat * N * (on ? 1.3 : 1)) % N, on ? 1 + +(since < CHEW) : 0), half = fly.width >> 1, [px, py] = top(), fy = Math.round(y - h * .7)
      g.drawImage(place().art, 0, 0)
      glints(g, t)
      for (const p of [...rest, foe]) drawPrey(g, p, t, true)
      g.drawImage(shade, Math.round(x + h * .45) - half, Math.round(y) - half)
      for (const p of on ? rest : [...rest, foe]) drawPrey(g, p, t)
      g.drawImage(fly, Math.round(x) - half, fy - half)
      if (on) drawPrey(g, foe, t), bar(g, px, py - 9, Math.max(0, foe.hp) / K.hp, LIFE, UI.foe)
      marks(g, px, py, span(foe), UI.foe)
      fx.numbers(g)
    },
  }
}
