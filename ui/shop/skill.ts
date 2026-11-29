import { num } from '../../core/math/num'
import { sound } from '../../audio/player/sound'
import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { dissolve } from '../../core/draw/dissolve'
import { own, save } from '../../core/save/save'
import { DF } from '../../data/dragonfly/body'
import { LUNGE } from '../../data/dragonfly/fight'
import { FLY, STAMINA } from '../../data/dragonfly/flight'
import { cast, PREY } from '../../data/enemies/enemies'
import { FOREST, UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { drawPrey } from '../../world/creatures/draw'
import type { Prey } from '../../world/creatures/prey'
import { span } from '../../world/creatures/span'
import { wear } from '../../world/dragonfly/sprite/sheet'
import { place, where } from '../../world/place/place'
import { bar } from '../parts/bar'
import { key } from '../parts/key'
import { marks } from '../parts/marks'
import { rear } from '../parts/rear'
import { squeeze } from '../parts/squeeze'
import { text } from '../text/text'

type Act = {
  hit: number; bonus: number; slide: number; rush?: boolean; cue?: number; jolt?: boolean; quiet?: boolean; spot?: number; pivot?: boolean; run?: number
  bites?: number[]; pop?: [number, string]; bar?(t: number): number; foe(t: number): number[]; mark?(g: Ctx, x: number, y: number, ang: number, since: number): void
}

const BW = 176, BH = 112, MID = 60, X = 432, Y = 100, RUN = 2.2, FADE = .4, WAIT = 1, EDGE = .25, GLIDE = .6, STOP = 1, TURN = .4, stage = ctx(mk(BW, BH))
const near = (t: number, at: number) => [100 + 10 * Math.min(1, t / at), 0]
const ACTS: Record<string, Act> = {
  'Lunge': { hit: 1.5, bonus: 2, slide: 12, cue: .86, jolt: true, foe: () => [126, -1.2] },
  'Ambush': {
    hit: 1.4, bonus: 2, slide: 10, foe: t => [84 + 30 * Math.min(1, t / 1.4), 0],
    mark(g, x, y, ang, since) {
      if (since > -.6 && since < 0) rear(g, x, y, ang, UI.foe)
    },
  },
  'Dive Strike': { hit: .8, bonus: 2, slide: 26, rush: true, foe: () => [112, Math.PI] },
  'Feeding Rest': { hit: 1.4, bonus: 1, slide: 10, foe: t => near(t, 1.4), pop: [1.4, '+1'], bar: t => t < 1.4 ? .3 - t * .02 : .27 + .04 * Math.min(1, (t - 1.4) / .3) },
  'Auto Target': { hit: 1.6, bonus: 1, slide: 10, spot: .25, foe: () => [120, -1.2] },
  'Auto Lunge': { hit: 1.5, bonus: 2, slide: 12, cue: .86, jolt: true, quiet: true, foe: () => [126, -1.2] },
  'Second Wind': { hit: 5, bonus: 1, slide: 0, foe: () => [400, 0], pop: [.8, '+20%'], bar: t => t < .8 ? .16 - t * .0875 : t < 1.8 ? .09 + .2 * (t - .8) : .29 - (t - 1.8) * .02 },
  'Double Bite': { hit: 1.4, bonus: 1, slide: 10, bites: [0, .15], foe: t => near(t, 1.4) },
  'Death Grip': { hit: 1, bonus: 1, slide: 10, run: 3.6, bites: [0, 1, 2], foe: t => near(t, 1), bar: t => Math.max(0, .06 - t * .04) },
  'Hover Stop': { hit: 1.5, bonus: 1, slide: 0, pivot: true, foe: () => [90, 0] },
}
let playing = '', from = 0, heard = -1

function frame(act: Act, t: number) {
  const kind = cast(where.stage).find(k => PREY[k].zone !== 'swarm')!, k = PREY[kind], bit = t >= act.hit, n = DF.flapFrames, mouth = DF.mouth * DF.scale + k.len / 2, u = Math.min(1, t / act.hit), cue = act.cue ?? 2
  const pre = cue / (cue + LUNGE.speed * (1 - cue)), pace = u < cue ? u * pre / cue : pre + (u - cue) / (1 - cue) * (1 - pre), glide = act.slide * (1 - (1 - Math.min(1, Math.max(0, t - act.hit) / GLIDE)) ** 2)
  const stop = act.foe(0)[0], e = Math.min(1, t / STOP), turned = Math.min(1, Math.max(0, (t - STOP) / TURN))
  const fx = act.pivot ? stop - (stop + 14) * (1 - e) ** 2 : -14 + (act.foe(act.hit)[0] - mouth + 14) * (act.cue ? pace : u) + glide
  const [ex, ang] = act.pivot ? [stop, bit ? -Math.PI / 2 : Math.PI] : bit ? [fx + mouth, act.foe(act.hit)[1]] : act.foe(t)
  const ey = act.pivot ? bit ? MID - mouth : MID - 26 + Math.sin(t * 3) * 2 : bit ? MID : MID + Math.sin(t * 3) * 2
  const foe = { kind, x: ex, y: ey + (bit ? FLY.height : k.h) * .7, h: bit ? FLY.height : k.h, ang, hp: k.hp, wings: true, flash: bit && t < act.hit + .1 ? 1 : 0, seed: .3 } as Prey
  const head = act.pivot ? Math.round(DF.headings / 4 * (1 - turned)) : DF.headings / 4
  const [fly, shade] = wear(save.color)(head, Math.floor(t * FLY.beat * n * (bit ? 1.3 : 1)) % n, bit ? 1 + +(t * 3 % 1 > .5) : 0), half = fly.width >> 1, far = ex - fx - mouth
  stage.drawImage(place().art, W / 2 - BW / 2, H / 2 - BH / 2, BW, BH, 0, 0, BW, BH)
  drawPrey(stage, foe, t, true)
  stage.drawImage(shade, Math.round(fx + FLY.height * .45) - half, Math.round(MID + FLY.height * .7) - half)
  if ((act.rush || u >= cue) && !bit) for (const [dx, dy, len] of [[-22, -5, 9], [-28, 1, 13], [-21, 6, 8]]) {
    stage.fillStyle = place().look.water[4]
    stage.fillRect(Math.round(fx + dx - len), MID + dy, len, 1)
  }
  drawPrey(stage, foe, t)
  if (act.cue && !bit) marks(stage, Math.round(ex), Math.round(ey), squeeze(span(foe), far), act.quiet ? UI.aim : UI.foe)
  if (act.spot !== undefined && !bit && t >= act.spot) marks(stage, Math.round(ex), Math.round(ey), span(foe), UI.aim)
  if (act.cue && !act.quiet && !bit && far <= LUNGE.far) key(stage, Math.round(fx) - 5, MID - 30, 'S', u >= cue)
  act.mark?.(stage, ex, ey, ang, t - act.hit)
  stage.drawImage(fly, Math.round(fx) - half, MID - half)
  if (act.bar) {
    const v = Math.max(0, act.bar(t))
    bar(stage, Math.round(fx), MID - 23, v, 18, v * 100 < STAMINA.tired ? FOREST.pink : UI.vigor)
  }
  if (act.pop && t >= act.pop[0] && t < act.pop[0] + .9) text(stage, act.pop[1], Math.round(fx), Math.round(MID - 30 - (t - act.pop[0]) * 14), UI.vigor, 'c', UI.panel)
  ;(act.bites ?? [0]).forEach((b, i, all) => {
    const s = t - act.hit - b, dx = (act.bar ? 14 : 0) + (i && b - all[i - 1] < .7 ? 22 : 0)
    if (s >= 0 && s < .7) text(stage, num(own('power') * act.bonus), Math.round(ex) + dx, Math.round(ey - 12 - s * 22), UI.gold, 'c', UI.panel)
  })
  return stage.canvas
}

export function skill(g: Ctx, name = '') {
  const now = performance.now() / 1000
  if (ACTS[name] && name !== playing) [playing, from] = [name, now]
  const act = ACTS[playing], run = act?.run ?? RUN, t = (now - from) % (run + FADE + WAIT), turn = (now - from) / (run + FADE + WAIT) | 0, stop = act?.jolt ? LUNGE.freeze : 0
  if (!act || t > run + FADE) return
  if (stop && t >= act.hit && heard !== from + turn) {
    heard = from + turn
    sound('thump')
  }
  dissolve(g, frame(act, t < act.hit ? t : Math.max(act.hit, t - stop)), X, Y, Math.min(1, t / EDGE, (run + FADE - t) / FADE))
}
