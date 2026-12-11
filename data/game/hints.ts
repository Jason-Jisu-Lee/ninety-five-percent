export const NEWS = { wait: 1.2, hold: 9, size: 3, title: 'Stronger Prey', lines: ['You can now unlock stronger prey'] }
export const TIPS = { hold: 15, slide: .35, left: 6, top: 48, wide: 230, fill: '#1f2e29', list: [{ kind: 'clamp', hold: 20, say: ['Clamp is an active skill', "Press 'D' while biting a manually targeted prey", 'It recharges 3 seconds after each use'] }, { kind: 'cicada', say: 'Stronger prey give you exponentially more LB' }] as { kind: string; say: string | string[]; hold?: number }[] }
export const LIFE = { fly: .6, flash: .25, hold: 5, arc: 30, lines: ['Lifeblood', 'Killing prey gives lifeblood'] }
export const TIRED ={ lines: ['Out of stamina', 'Resting at the closest rest spot'] }
