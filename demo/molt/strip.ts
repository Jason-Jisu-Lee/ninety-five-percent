import { ctx, mk } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { CH, CW, NAME, row } from '../../ui/lair/row'
import { text } from '../../ui/text/text'

export const NAMES: [hex: string, name: string, games: string][] = [
  [UI.text, 'Now', ''],
  ['#ff8000', 'Legendary orange', 'World of Warcraft, Diablo, Borderlands'],
  ['#d47a35', 'Unique burnt orange', 'Path of Exile (#af6025, lightened to read on the panel)'],
  ['#e6cc80', 'Artifact pale gold', 'World of Warcraft'],
]

export function strip(col: string) {
  const g = ctx(mk(CW, CH))
  row(g, { name: 'Molts' }, 0, 0, false, true, 10000, true, false, 0)
  text(g, 'Molts', NAME, 12, col)
  return g.canvas
}
