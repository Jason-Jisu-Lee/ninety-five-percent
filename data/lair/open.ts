import { ARMED, BIG } from '../game/quests'

export const COUNT = ['Dragonfly'], WAVE: Record<number, string> = { 2: 'marsh' }
export const AFTER: Record<string, string> = {
  ...Object.fromEntries(['Perch Hunter', 'Chain Dart', 'Wing Clip', 'Refuel', 'Auto Dart', 'Double Bite', 'Death Grip', 'Marked Prey', 'Swarm', 'Appetite', 'Clean Kill', 'Sharper Jaws', 'Stronger Heart', 'Longer Wings', 'More Efficient Lungs', 'First Blood'].map(n => [n, 'mayfly'])), 'Strong Heart': ARMED,
  ...Object.fromEntries(['Wildlife', 'Fast Recovery', 'Molts', 'Second Wind', 'Bleed', 'Sixth Sense', 'Pack Hunt', 'Second Helping', 'Golden Luck', 'Golden Blood'].map(n => [n, BIG])), 'Slow Mend': 'marsh',
}, GROWN = 'mayfly'
export const BEFORE: Record<string, string[]> = { Instinct: ['Dart', 'Ambush'] }
export const KEEP = 3, TIERS: Record<string, string[]> = { 'Low Tier Pond Prey': ['moth', 'mayfly'], 'Mid Tier Pond Prey': ['ladybug', 'butterfly'], 'High Tier Pond Prey': ['junebeetle', 'bumblebee'], 'Low Tier Marsh Prey': ['cicada', 'locust', 'wasp'], 'Mid Tier Marsh Prey': ['mantis', 'giantwaterbug', 'hornet'], 'High Tier Marsh Prey': ['stagbeetle', 'rhinocerosbeetle'] }
export const REQUIRES: Record<string, string[]> = {
  Dragonfly: ['Auto Target', 'Auto Dart'], 'Sharper Jaws': ['Sharp Jaws'], 'Stronger Heart': ['Strong Heart'], 'Longer Wings': ['Long Wings'], 'More Efficient Lungs': ['Efficient Lungs'],
  Drain: ['Siphon'], 'Golden Luck': ['Drain'], 'Golden Blood': ['Drain'], 'Second Helping': ['Siphon'], 'Mid Tier Pond Prey': ['Low Tier Pond Prey'], 'High Tier Pond Prey': ['Mid Tier Pond Prey', 'Strong Heart'], 'Low Tier Marsh Prey': ['High Tier Pond Prey'], 'Mid Tier Marsh Prey': ['Low Tier Marsh Prey'], 'High Tier Marsh Prey': ['Mid Tier Marsh Prey'],'Strong Heart': ['Sharp Jaws'], 'Marked Prey': ['Auto Target'], 'Quick Target': ['Auto Target'],'Nectar Mist Spray': ['Nectar Mist'], Surround: ['Pack Hunt'], Scavenger: ['Bleed'], 'Marked Bounty': ['Auto Target'],
}, DEEP: Record<string, number> = { 'Strong Heart': 6, 'Sharper Jaws': 7, 'Stronger Heart': 7, 'Longer Wings': 7, 'More Efficient Lungs': 7, 'Second Helping': 2 }
export const GOALS: Record<string, string> = { 'Auto Target': 'auto', Dragonfly: 'hatch' }, BARRED: Record<string, string> = { bumblebee: 'Dragonfly' }
export const NEEDS: Record<string, [name: string, level: number]> = { junebeetle: ['Wing Clip', 1], bumblebee: ['Strong Heart', 1] }
export const SPECIAL = ['Molts']
export const ONCE: Record<string, [kind: string, say: string]> = { Molts: ['marsh', 'Reach Marsh once'] }
export const LESSON = [['Anatomy', 'Sharp Jaws'], ['Anatomy', 'Long Wings'], ['Instinct', 'Dart']]
export const FIRST: Record<string, string[]> = { Anatomy: ['Sharp Jaws', 'Long Wings', 'Efficient Lungs'], Instinct: ['Dart', 'Ambush'] }
