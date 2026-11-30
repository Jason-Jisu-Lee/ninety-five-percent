import { ARMED, BIG } from '../game/quests'

export const HIDDEN: string[] = [], COUNT = ['Dragonfly']
export const AFTER: Record<string, string> = {
  ...Object.fromEntries(['Fast Recovery', 'Feeding Rest', 'Auto Dart', 'Double Bite', 'Death Grip', 'Marked Prey', 'Swarm', 'Appetite'].map(n => [n, 'mayfly'])), 'Strong Heart': ARMED,
  ...Object.fromEntries(['Wildlife', 'Sharper Jaws', 'Stronger Heart', 'Longer Wings', 'More Efficient Lungs', 'Slow Mend', 'Second Wind', 'Pack Hunt', 'Second Helping', 'Golden Luck', 'Golden Blood'].map(n => [n, BIG])),
}, GROWN = 'mayfly'
export const BEFORE: Record<string, string[]> = { Instinct: ['Dart', 'Ambush'] }
export const OPEN: Record<string, string[]> = {
  Instinct: ['Dart', 'Ambush', 'Auto Target', 'Feeding Rest', 'Auto Dart', 'Second Wind', 'Double Bite', 'Death Grip'],
  Swarm: ['Dragonfly', 'Marked Prey', 'Pack Hunt'],
  Appetite: ['Siphon', 'Drain', 'Second Helping', 'Golden Luck', 'Golden Blood'],
  Wildlife: ['Low Tier Prey', 'Mid Tier Prey', 'High Tier Prey', 'Fruit Fly Swarm', 'More Moths', 'More Mayflies', 'More Ladybugs', 'More Butterflies', 'More June Beetles', 'More Bumblebees'],
}
export const KEEP = 4, TIERS: Record<string, string[]> = { 'Low Tier Prey': ['moth', 'mayfly'], 'Mid Tier Prey': ['ladybug', 'butterfly'], 'High Tier Prey': ['junebeetle', 'bumblebee'] }
export const REQUIRES: Record<string, string[]> = {
  Dragonfly: ['Auto Target', 'Auto Dart'], 'Sharper Jaws': ['Sharp Jaws'], 'Stronger Heart': ['Strong Heart'], 'Longer Wings': ['Long Wings'], 'More Efficient Lungs': ['Efficient Lungs'],
  Drain: ['Siphon'], 'Mid Tier Prey': ['Low Tier Prey'], 'High Tier Prey': ['Mid Tier Prey'], 'Strong Heart': ['Sharp Jaws'], 'Marked Prey': ['Auto Target'],
}, DEEP: Record<string, number> = { 'Strong Heart': 6, 'Sharper Jaws': 7, 'Stronger Heart': 7, 'Longer Wings': 7, 'More Efficient Lungs': 7 }
export const MORE: Record<string, string> = { moth: 'More Moths', mayfly: 'More Mayflies', ladybug: 'More Ladybugs', butterfly: 'More Butterflies', junebeetle: 'More June Beetles', bumblebee: 'More Bumblebees' }
export const GOALS: Record<string, string> = { 'Auto Target': 'auto', Dragonfly: 'hatch' }, BARRED: Record<string, string> = { bumblebee: 'Dragonfly' }
export const LESSON = [['Anatomy', 'Sharp Jaws'], ['Anatomy', 'Long Wings'], ['Instinct', 'Dart']]
export const FIRST: Record<string, string[]> = { Anatomy: ['Sharp Jaws', 'Long Wings', 'Efficient Lungs'], Instinct: ['Dart', 'Ambush'] }
export const LATER = ['Hard Shell', 'Dive Strike']
