import { sound } from '../audio/player/sound'
import { num } from '../core/math/num'
import { own, save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { FIGHT } from '../data/dragonfly/fight'
import { FLY } from '../data/dragonfly/flight'
import { cast, PREY } from '../data/enemies/enemies'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { marks } from '../ui/parts/marks'
import { drawPrey } from '../world/creatures/draw'
import type { Prey } from '../world/creatures/prey'
import { span } from '../world/creatures/span'
import { wear } from '../world/dragonfly/sprite/sheet'
import { effects } from '../world/game/effects'
import { place, where } from '../world/place/place'

const kind = cast(where.stage).find(k => PREY[k].zone !== 'swarm')!, k = PREY[kind], AUTO = .15, CHEW = FIGHT.bite * .45
export const SW = 144, SH = 80, MID = 42, FX = 54, COOL = 3, BITE = Math.round(FX + DF.mouth * DF.scale), EX = Math.round(BITE + k.len / 2)

export type Hold = { g: Ctx; t: number; cool: number; age: number; r: number }
export type Look = { name: string; stop?: number; snd?: 'thump' | 'tap'; flash?: number; shake?: boolean; pop?: number; mark?(h: Hold): [number, string]; draw?(h: Hold): void }

export function hold(look: Look, lag: number) {
  const g = ctx(mk(SW, SH)), fx = effects(), base = own('power'), foe = { kind, x: EX, y: MID + FLY.height * .7, h: FLY.height, ang: 0, hp: k.hp, wings: true, flash: 0, seed: .3 } as Prey
  const h: Hold = { g, t: 0, cool: 0, age: 9, r: span(foe) }, total = num(base * 2), math = num(base) + '+' + num(base)
  let wait = FIGHT.bite + lag, bites = 0, since = 9, halt = 0
  const bite = (flash = .1) => [foe.flash, since, wait] = [flash, 0, FIGHT.bite]
  function press() {
    if (h.cool) return
    bite(look.flash)
    Object.assign(h, { cool: COOL, age: 0 })
    bites = 0
    halt = look.stop ?? 0
    if (look.snd) sound(look.snd)
    if (!look.pop) fx.hit(EX, MID - 10, total, UI.text, math)
  }
  function step(dt: number, auto: boolean) {
    if (halt > 0) return void (halt -= dt)
    if (!auto) bites = 0
    h.t += dt
    since += dt
    foe.flash -= dt
    h.cool = Math.max(0, h.cool - dt)
    fx.step(dt)
    if (look.pop && h.age < look.pop && h.age + dt >= look.pop) fx.hit(EX, MID - 10, total, UI.text, math)
    h.age += dt
    if ((wait -= dt) <= 0) bite(), bites++, fx.hit(EX, MID - 10, num(base))
    if (bites >= 3 && since >= AUTO) press()
  }
  function draw() {
    const n = DF.flapFrames, [fly, shade] = wear(save.color)(DF.headings / 4, Math.floor(h.t * FLY.beat * n * 1.3) % n, 1 + +(since < CHEW)), half = fly.width >> 1, [r, col] = look.mark?.(h) ?? [h.r, UI.foe]
    foe.x = EX + (look.shake && h.age < .15 ? (h.age * 40 & 1 || -1) * (h.age < .07 ? 2 : 1) : 0)
    g.drawImage(place().art, (W - SW) / 2, (H - SH) / 2, SW, SH, 0, 0, SW, SH)
    drawPrey(g, foe, h.t, true)
    g.drawImage(shade, Math.round(FX + FLY.height * .45) - half, Math.round(MID + FLY.height * .7) - half)
    drawPrey(g, foe, h.t)
    marks(g, EX, MID, r, col)
    g.drawImage(fly, FX - half, MID - half)
    look.draw?.(h)
    fx.numbers(g)
  }
  return { canvas: g.canvas, press, frame: (dt: number, auto: boolean) => (step(dt, auto), draw()) }
}
