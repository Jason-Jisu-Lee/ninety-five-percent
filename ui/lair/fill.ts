import { num } from '../../core/math/num'
import { level } from '../../core/save/save'
import { UPGRADES } from '../../data/lair/upgrades'

export function fill(name: string, text: string, next = true) {
  const n = level(name), max = UPGRADES[name]?.[2].length ?? 0
  return text.replace(/\[(?:([\d.]+)\+)?([\d.]+)([^\]]*)\]/g, (_, base = '0', v: string, unit: string) => num(+base + +v * Math.max(1, n)) + unit + (next && n && n < max ? ` (+${num(+v)}${unit})` : ''))
}
