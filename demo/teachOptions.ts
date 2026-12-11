import { blend, type Ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { W } from '../data/look/screen'
import { tip } from '../ui/hint/tip'
import { dialog } from '../ui/parts/dialog'
import { key } from '../ui/parts/key'
import { SLOT } from './teachBar'
import { freeze, WAIT } from './teachFreeze'
import type { Hunt } from './teachHunt'
import { cue, long } from './teachKey'

export type Run = { rate(): number; wait(): number; step(r: number): void; press(): void; draw(g: Ctx, r: number): void; edge?(r: number): string; hover?(x: number, y: number): void; click?(x: number, y: number): void }
type Opt = { name: string; say: string; len: number; make(s: Hunt): Run }

const TIP = ['Clamp is an active skill', "Press '1' while biting a manually targeted prey", 'It recharges 3 seconds after each use']
const BOX = ['Clamp', '', 'Press 1 while a Dragonfly bites a prey you marked', 'It bites at once for x2 damage', 'Ready again after 3 seconds']
const DOWN = .15, SOON = .6, HOLD = 3, SLOW = .15, LONG = 4

function caps(g: Ctx, s: Hunt, r: number, from: number, to: number, prey: boolean) {
  const n = s.uses(), down = s.ago() < DOWN && n > from && n <= to, b = down ? 0 : Math.round(Math.sin(r * 5)), [px, py] = s.at()
  if (!down && !(s.ready() && n >= from && n < to)) return
  key(g, SLOT[0] + 3, SLOT[1] - 21 + b, '1', down)
  if (prey) key(g, px - 5, py - 47 + b, '1', down)
}

function frozen(s: Hunt, from: number): Run {
  const f = freeze(s)
  return {
    rate: () => +!f.live(),
    wait: () => f.live() ? HOLD : s.ready() && s.uses() && s.uses() < from ? SOON : Infinity,
    step: f.step,
    press: () => (f.press(), s.press()),
    draw: (g, r) => (f.draw(g), caps(g, s, r, 1, from, false)),
  }
}

export const OPTIONS: Opt[] = [
  {
    name: 'Tip', len: 12, say: 'What the game does today: when Clamp is bought, this tip slides in under the lifeblood counter for 20 seconds, and the game never pauses',
    make: s => ({ rate: () => 1, wait: () => s.ready() && s.uses() < 2 ? 1.5 : Infinity, step() {}, press: s.press, draw: (g, r) => r > SOON && tip(g, TIP, r - SOON, 20) }),
  },
  {
    name: 'Freeze and spotlight', len: 10.5, say: 'The first time a Dragonfly bites a prey you marked while Clamp is ready, the game freezes and lights up the Clamp slot and the prey; only pressing 1 goes on, and the Clamp bite lands at once',
    make: s => frozen(s, 1),
  },
  {
    name: 'Key prompt', len: 14.5, say: 'No pause: whenever Clamp can be used, a 1 key bobs over the Clamp slot and over the bitten prey and goes down when pressed; gone for good after the 3rd Clamp',
    make: s => ({ rate: () => 1, wait: () => s.ready() && s.uses() < 3 ? SOON : Infinity, step() {}, press: s.press, draw: (g, r) => caps(g, s, r, 0, 3, true) }),
  },
  {
    name: 'Slow motion', len: 13, say: 'The first time a Dragonfly bites a prey you marked while Clamp is ready, the game runs at 15% speed for up to 4 seconds and the slot pulses gold; pressing 1 snaps back to full speed with the Clamp bite, and if time runs out it tries again on the next bite',
    make: s => {
      let on = -1, hit = -9, need = 1, now = 0
      const slow = () => on >= 0, glow = (r: number) => .5 + .5 * Math.sin(r * 9)
      return {
        rate: () => slow() ? SLOW : 1,
        wait: () => slow() && need > 1 ? 1.5 : Infinity,
        step(r) {
          now = r
          if (slow() && r - on >= LONG) on = -1, need = s.bites() + 1
          else if (!slow() && !s.uses() && s.ready() && s.bites() >= need && s.since() >= WAIT) on = r
        },
        press() {
          if (slow()) on = -1, hit = now
          s.press()
        },
        edge: r => slow() ? blend(UI.line, UI.gold, glow(r)) : UI.line,
        draw(g, r) {
          const [x, y] = s.at()
          if (slow()) Object.assign(g, { globalAlpha: glow(r), strokeStyle: UI.gold }).strokeRect(SLOT[0] - 1.5, SLOT[1] - 1.5, 20, 20), g.globalAlpha = 1
          if (slow() || now - hit < DOWN) cue(g, Math.round(x - long('Press') / 2), y - 34, !slow(), 'Press')
        },
      }
    },
  },
  {
    name: 'Box', len: 11, say: 'Right after Clamp is bought, the game pauses with the standard box, the same one Molts uses, until Got it is clicked',
    make: s => {
      const d = dialog()
      let k = 0
      return {
        rate: () => +!d.shown(),
        wait: () => !d.shown() && s.ready() && !s.uses() ? 1.5 : Infinity,
        step(r) {
          if (!k && r >= .5) k = 1, d.open(BOX, [['Got it', () => {}]])
          if (k === 1 && r >= 4.1) k = 2, d.hover(W / 2, 320)
          if (k === 2 && r >= 4.5) k = 3, d.click(W / 2, 320)
        },
        press: () => d.shown() || s.press(),
        hover: d.hover,
        click: d.click,
        draw: g => d.draw(g),
      }
    },
  },
  {
    name: 'Freeze once, then prompts', len: 13.5, say: 'Option 2 the very first time, then the small 1 key over the Clamp slot for the next 2 uses',
    make: s => frozen(s, 3),
  },
]
