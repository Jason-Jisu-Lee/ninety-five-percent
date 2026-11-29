import { ARMED } from '../game/quests'

export const HIDDEN = ['Appetite', 'Wildlife'], RIPE = 3, FREE = 1
export const NEEDS: Record<string, string> = { 'Sharper Jaws': 'Sharp Jaws', 'Stronger Heart': 'Strong Heart', 'Longer Wings': 'Long Wings', 'More Efficient Lungs': 'Efficient Lungs', 'Bigger Bounty': 'Bounty' }
export const AFTER: Record<string, string> = { 'Fast Recovery': 'mayfly', 'Strong Heart': ARMED, 'Feeding Rest': 'mayfly', 'Auto Lunge': 'mayfly', Swarm: 'mayfly' }, GROWN = 'mayfly'
export const BEFORE: Record<string, string[]> = { Instinct: ['Lunge', 'Ambush'] }
export const OPEN: Record<string, string[]> = { Instinct: ['Lunge', 'Ambush', 'Auto Target', 'Feeding Rest', 'Auto Lunge'], Swarm: ['Second Dragonfly'], Appetite: ['Bounty', 'Bigger Bounty'] }
export const ONLY: Record<string, string[]> = { Instinct: ['Lunge', 'Ambush', 'Feeding Rest', 'Auto Target', 'Auto Lunge'], Swarm: ['Second Dragonfly'], Appetite: ['Bounty', 'Bigger Bounty'] }
export const REQUIRES: Record<string, string[]> = { 'Second Dragonfly': ['Auto Target', 'Auto Lunge'] }
export const GOALS: Record<string, string> = { 'Auto Target': 'auto', 'Second Dragonfly': 'hatch' }
export const LESSON = [['Anatomy', 'Sharp Jaws'], ['Instinct', 'Lunge']]
export const FIRST: Record<string, string[]> = { Anatomy: ['Sharp Jaws', 'Long Wings', 'Efficient Lungs'], Instinct: ['Lunge', 'Ambush'] }
export const LATER = ['Hard Shell', 'Slow Mend', 'Dive Strike']
