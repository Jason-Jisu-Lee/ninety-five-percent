import { num } from '../../core/math/num'
import { level } from '../../core/save/save'
import { levels } from '../../data/lair/upgrades'

export function fill(name: string, text: string, next = true) {
  const n = level(name), max = levels(name)
  return text.replace(/\[(?:([\d.]+)\+)?([\d.]+)([^\]]*)\]/g, (_, base = '0', v: string, unit: string) => num(+base + +v * Math.max(1, n)) + unit + (next && n && n < max ? ` (+${num(+v)}${unit})` : ''))
}
