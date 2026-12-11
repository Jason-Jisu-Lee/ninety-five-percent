import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { wav } from '../audio/chip/wav.mjs'
import { chomp, crunch, double, snap, squelch, tear } from './chomp.mjs'

const PICKS = [[crunch, .145], [snap, .273], [chomp, .129], [squelch, .18], [double, .207], [tear, .147]]

PICKS.forEach(([wave, peak], i) => {
  const mono = wave()
  writeFileSync(join(import.meta.dirname, `chomp${i + 1}.wav`), wav([mono], peak / mono.reduce((a, v) => Math.max(a, Math.abs(v)), 0)))
})
