import type { Stat } from '../dragonfly/stats'

export const ADAPT = { every: 10, add: .05, more: .03, lap: 6, stats: ['power', 'health'] as Stat[] }

export function rise(n: number) {
  const m = n / ADAPT.lap | 0
  return ADAPT.lap * (ADAPT.add * m + ADAPT.more * m * (m - 1) / 2) + n % ADAPT.lap * (ADAPT.add + ADAPT.more * m)
}
