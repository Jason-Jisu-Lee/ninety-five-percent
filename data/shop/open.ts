import { ARMED } from '../game/quests'

export const HIDDEN = ['Wildlife'], RIPE = 3, FREE = 1
export const NEEDS: Record<string, string> = { 'Sharper Jaws': 'Sharp Jaws', 'Stronger Heart': 'Strong Heart', 'Longer Wings': 'Long Wings', 'More Efficient Lungs': 'Efficient Lungs', 'Bigger Bounty': 'Bounty' }
export const AFTER: Record<string, string> = { 'Fast Recovery': 'mayfly', 'Strong Heart': ARMED, 'Feeding Rest': 'mayfly', 'Auto Lunge': 'mayfly', Swarm: 'mayfly', Appetite: 'mayfly' }, GROWN = 'mayfly'
export const BEFORE: Record<string, string[]> = { Instinct: ['Lunge', 'Ambush'] }
export const OPEN: Record<string, string[]> = { Instinct: ['Lunge', 'Ambush', 'Auto Target', 'Feeding Rest', 'Auto Lunge'], Swarm: ['Dragonfly'], Appetite: ['Bounty', 'Bigger Bounty'] }
export const REQUIRES: Record<string, string[]> = { Dragonfly: ['Auto Target', 'Auto Lunge'] }
export const GOALS: Record<string, string> = { 'Auto Target': 'auto', Dragonfly: 'hatch' }
export const LESSON = [['Anatomy', 'Sharp Jaws'], ['Instinct', 'Lunge']]
export const FIRST: Record<string, string[]> = { Anatomy: ['Sharp Jaws', 'Long Wings', 'Efficient Lungs'], Instinct: ['Lunge', 'Ambush'] }
export const LATER = ['Hard Shell', 'Slow Mend', 'Dive Strike']
