import { u32 } from '../../../core/screen/canvas'
import { DF } from '../../../data/dragonfly/body'
import { WING } from '../../../data/dragonfly/colors'
import { look } from '../../../world/dragonfly/sprite/look'
import { raster } from '../../../world/dragonfly/sprite/raster'
import { size } from '../../../world/dragonfly/sprite/sprite'
import { wings } from '../../../world/dragonfly/sprite/wings'

const K = DF.scale, S = size(K), C = S / 2, INK = look('azure'), KINDS = ['fore', 'hind'] as const
const KEEP = { fore: { ...DF.fore }, hind: { ...DF.hind } }, BACK = { fore: 1.25, hind: 1.35 }
const ROLE = new Map(Object.entries({ f: WING.fill, v: WING.vein, c: WING.costa, s: WING.stigma }).map(([r, h]) => [u32(h), r]))

export function wing(len: number, fold: number, wide: number) {
  for (const k of KINDS) Object.assign(DF[k], { L: KEEP[k].L * len, sweep: KEEP[k].sweep + (BACK[k] - KEEP[k].sweep) * fold, chord: KEEP[k].chord * wide })
  const r = raster(S), px: [x: number, y: number, role: string][] = []
  wings(r, (x, y) => [C + K * x, C + K * y], INK, 0, 0, 0, true)
  for (const k of KINDS) Object.assign(DF[k], KEEP[k])
  r.p.u.forEach((v, i) => {
    const role = ROLE.get(v)
    if (role) px.push([i % S - 11, (i / S | 0) - 21, role])
  })
  return px
}
