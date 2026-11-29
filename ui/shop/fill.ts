import { num } from '../../core/math/num'
import { level } from '../../core/save/save'
import { UPGRADES } from '../../data/shop/upgrades'

export function fill(name: string, text: string, next = true) {
  const n = level(name), max = UPGRADES[name]?.[2].length ?? 0
  return text.replace(/\[([\d.]+)([^\]]*)\]/g, (_, v: string, unit: string) => num(+v * Math.max(1, n)) + unit + (next && n && n < max ? ` (+${num(+v)}${unit})` : ''))
}
