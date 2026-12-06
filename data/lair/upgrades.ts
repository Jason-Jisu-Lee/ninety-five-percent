import type { Stat } from '../dragonfly/stats'
import { PREY, type Kind } from '../enemies/enemies'
import { DEG } from '../dragonfly/flight'
import { KEEP, TIERS } from './open'
import TABS from './list.json'

const GIVES: Record<string, [stat: Stat, each: number]> = {
  'Sharp Jaws': ['power', .25],
  'Sharper Jaws': ['power', .5],
  'Strong Heart': ['health', .25],
  'Stronger Heart': ['health', .5],
  'Thick Skin': ['health', 1],
  'Hard Shell': ['armor', 1],
  'Long Wings': ['speed', .1],
  'Longer Wings': ['speed', .2],
  'Efficient Lungs': ['stamina', .12],
  'More Efficient Lungs': ['stamina', .25],
  'Fast Recovery': ['rest', .1],
  'Slow Mend': ['mend', 1],
  'Molts': ['molt', 1],
  'Dart': ['dart', 1],
  'Ambush': ['ambush', 1],
  'Dive Strike': ['dive', 1],
  'Auto Target': ['auto', 1],
  'Quick Target': ['quick', 1],
  'Auto Dart': ['autodart', 1],
  'Perch Hunter': ['perch', 1],
  'Chain Dart': ['again', 1],
  'Wing Clip': ['clip', 1],
  'Refuel': ['fuel', 1],
  'Second Wind': ['wind', 1],
  'Double Bite': ['twice', .2],
  'Death Grip': ['grip', 1],
  'Bleed': ['bleed', 1],
  'Sixth Sense': ['sixth', 1],
  'Dragonfly': ['mates', 1],
  'Marked Prey': ['lead', 1],
  'Pack Hunt': ['pack', 1],
  'Second Helping': ['tenth', 1],
  'Fruit Fly Swarm': ['nest', 1],
  'Abundance': ['flock', 1],
  'Ghost Prey': ['ghost', 1],
  'Nectar Mist': ['mist', 1],
  'Nectar Mist Spray': ['spray', 1],
  'Low Tier Pond Prey': ['wild', 2],
  'Mid Tier Pond Prey': ['wild', 2],
  'High Tier Pond Prey': ['wild', 2],
  'Siphon': ['bounty', 1],
  'Drain': ['bounty', 2],
  'Clean Kill': ['clean', 1],
  'Greed': ['greed', .25],
  'First Blood': ['first', 1],
  'Killing Streak': ['streak', 1],
  'Golden Luck': ['gold', .02],
  'Golden Blood': ['rich', .2],
}
const COST: Record<string, number[]> = {
  ...Object.fromEntries(TABS.flatMap(t => t.items).filter(i => i.cost.length).map(i => [i.name, i.cost])),
  ...Object.fromEntries(Object.entries(TIERS).map(([name, kinds]) => [name, [kinds.reduce((n, k) => n + PREY[k as Kind].unlock, 0) * KEEP]])),
}

export const FLAT = ['Thick Skin']
export const ALSO:Record<string, [stat: Stat, each: number]> = { 'Long Wings': ['turn', 10 / DEG], 'Longer Wings': ['turn', 25 / DEG] }
export const UPGRADES: Record<string, [stat: Stat, each: number, cost: number[]]> = Object.fromEntries(Object.entries(GIVES).map(([name, give]) => [name, [...give, COST[name] ?? []]]))
