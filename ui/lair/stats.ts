import { num, whole } from '../../core/math/num'
import { ARMED } from '../../data/game/quests'
import { gain, level } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { FIGHT } from '../../data/dragonfly/fight'
import { CM, DEG, FLY, STAMINA } from '../../data/dragonfly/flight'
import { BASE, QUIET, STAT, type Stat } from '../../data/dragonfly/stats'
import { UI } from '../../data/look/palette'
import { ALSO, FLAT, UPGRADES } from '../../data/lair/upgrades'
import { note } from '../parts/note'
import { text, width } from '../text/text'
import { before } from './rules'

export const WIDE = 176
const up = (v: number) => Math.ceil(v - 1e-9)
const flat = (s: Stat) => FLAT.filter(n => UPGRADES[n][0] === s).reduce((t, n) => t + gain(n) * level(n), 0)
const ALL: [label: string, stat: Stat, value: (v: number, speed: number) => number, unit: string, hint: string][] = [
  ['Damage', 'power', v => v, '', 'Damage per attack'],
  ['Attack speed', 'bite', v => v / FIGHT.bite, '/s', 'Attacks per second'],
  ['Health', 'health', v => v, '', 'Hit points'],
  ['Armor', 'armor', v => v, '', 'Damage blocked per attack'],
  ['Speed', 'speed', v => whole(FLY.top * v / CM), ' cm/s', 'Flying speed'],
  ['Turning', 'turn', (v, speed) => Math.round(Math.min(DEG * v, FLY.top * speed / FLY.pivot * 180 / Math.PI)), ' deg/s', 'How fast it turns'],
  ['Stamina', 'stamina', v => up(100 / STAMINA.drain * v), '', 'How long it can fly'],
  ['Rest', 'rest', v => up(STAMINA.regen * v), '%/s', 'Stamina regained per second of rest'],
  ['Mend', 'mend', v => v, '/s', 'Health regained per second of flight'],
]
export const rows = () => ALL.filter(r => !QUIET.includes(r[1]) && (r[1] !== 'health' || !before(ARMED)) && (r[1] !== 'mend' || !before('marsh')))
export const shown = (i: number, v: number, speed: number) => num(rows()[i][2](v, speed)) + rows()[i][3]

export function stats(x: number, y: number) {
  let over = -1, on = false
  const plain = (i: number) => shown(i, STAT[rows()[i][1]], STAT.speed)
  return {
    hover(mx: number, my: number) {
      const i = mx >= x && mx < x + WIDE ? Math.floor((my - y - 4) / 10) : -1
      over = rows()[i] ? i : -1
      on = over >= 0 && mx >= x + WIDE - width(plain(over)) - 2
    },
    draw(g: Ctx, hot = '') {
      const [stat, , cost] = UPGRADES[hot] ?? [], next = level(hot) < (cost?.length ?? 0), also = ALSO[hot]
      const add = (s: Stat) => next ? (s === stat ? gain(hot) : 0) + (also?.[0] === s ? also[1] : 0) : 0, speed = STAT.speed + add('speed')
      rows().forEach(([label, s, value, unit], i) => {
        const ry = y + 12 + i * 10, lit = s === stat || also?.[0] === s, base = value(BASE[s], BASE.speed), now = value(STAT[s] + add(s), speed)
        text(g, label, x, ry, lit ? UI.gold : i === over && !on ? UI.accent : UI.text)
        if (!(on && i === over && !lit && now !== base)) return text(g, num(now) + unit, x + WIDE, ry, lit && next ? UI.gold : UI.text, 'r')
        const fl = value(BASE[s] + flat(s), BASE.speed) - base, parts = [['(' + num(base), UI.text], ['+' + num(now - base - fl), UI.accent], ['+' + num(fl), UI.gold], [')' + unit, UI.text]].filter(p => p[0] !== '+0')
        let px = x + WIDE - width(parts.map(p => p[0]).join(''))
        for (const [t, c] of parts) {
          text(g, t[0], px, ry, UI.text)
          text(g, t.slice(1), px + width(t[0]) + 1, ry, c)
          px += width(t) + 1
        }
      })
    },
    tip(g: Ctx) {
      if (over >= 0 && !on) note(g, [rows()[over][4]], x - 8, y + over * 10 + 1, true)
    },
  }
}
