import type { Enemy } from '../../data/enemies/enemies'

export const traits = (k: Enemy) => ([
  [k.sting, 'Sting', `${Math.round((k.odds || 1) * 100)}% chance it stings once when attacked`],
  [k.grip, 'Breaks free', 'Escapes a hold after a moment'],
] as const).filter(t => t[0]).map(([, name, text]) => [name, text] as [string, string])
