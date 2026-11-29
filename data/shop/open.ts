import { ARMED, BIG } from '../game/quests'

export const HIDDEN: string[] = [], RIPE = 3, COUNT = ['Dragonfly']
export const NEEDS: Record<string, string> = { 'Sharper Jaws': 'Sharp Jaws', 'Stronger Heart': 'Strong Heart', 'Longer Wings': 'Long Wings', 'More Efficient Lungs': 'Efficient Lungs', Drain: 'Siphon', 'Mid Tier Prey': 'Low Tier Prey', 'High Tier Prey': 'Mid Tier Prey' }
export const AFTER: Record<string, string> = {
  'Fast Recovery': 'mayfly', 'Strong Heart': ARMED, 'Feeding Rest': 'mayfly', 'Auto Lunge': 'mayfly', Swarm: 'mayfly', Appetite: 'mayfly',
  ...Object.fromEntries(['Wildlife', 'Sharper Jaws', 'Stronger Heart', 'Longer Wings', 'More Efficient Lungs', 'Slow Mend', 'Second Wind', 'Double Bite', 'Death Grip', 'Marked Prey', 'Pack Hunt', 'Second Helping', 'Golden Luck', 'Golden Blood'].map(n => [n, BIG])),
}, GROWN = 'mayfly'
export const BEFORE: Record<string, string[]> = { Instinct: ['Lunge', 'Ambush'] }
export const OPEN: Record<string, string[]> = {
  Instinct: ['Lunge', 'Ambush', 'Auto Target', 'Feeding Rest', 'Auto Lunge', 'Second Wind', 'Double Bite', 'Death Grip'],
  Swarm: ['Dragonfly', 'Marked Prey', 'Pack Hunt'],
  Appetite: ['Siphon', 'Drain', 'Second Helping', 'Golden Luck', 'Golden Blood'],
  Wildlife: ['Low Tier Prey', 'Mid Tier Prey', 'High Tier Prey'],
}
export const KEEP = 4, TIERS: Record<string, string[]> = { 'Low Tier Prey': ['moth', 'mayfly'], 'Mid Tier Prey': ['ladybug', 'butterfly'], 'High Tier Prey': ['junebeetle', 'bumblebee'] }
export const REQUIRES: Record<string, string[]> = { Dragonfly: ['Auto Target', 'Auto Lunge'] }
export const GOALS: Record<string, string> = { 'Auto Target': 'auto', Dragonfly: 'hatch' }
export const LESSON = [['Anatomy', 'Sharp Jaws'], ['Instinct', 'Lunge']]
export const FIRST: Record<string, string[]> = { Anatomy: ['Sharp Jaws', 'Long Wings', 'Efficient Lungs'], Instinct: ['Lunge', 'Ambush'] }
export const LATER = ['Hard Shell', 'Dive Strike']
