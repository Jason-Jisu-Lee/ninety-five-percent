import type { Enemy } from '../../data/enemies/enemies'

export const traits = (k: Enemy) => ([
  [k.grip, 'Breaks free', 'Escapes a hold after a moment'],
] as const).filter(t => t[0]).map(([, name, text]) => [name, text] as [string, string])
