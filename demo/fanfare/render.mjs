import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { INST, render, SR } from '../../audio/band/engine.mjs'
import { wav } from '../../audio/chip/wav.mjs'
import CUES from './cues.mjs'
import { ORCH, reseed } from './orch.mjs'

Object.assign(INST, ORCH)
const pick = [...(process.argv[2] ?? '12345')].map(Number), dry = process.argv.includes('dry'), PEAK = .89, LOUD = .13

for (const k of pick) {
  const cue = CUES[k - 1], t0 = Date.now()
  reseed(k * 7919)
  const mix = render(cue), win = SR, n = mix.l.length
  let run = 0, top = 0
  for (let i = 0; i < n; i++) {
    run += mix.l[i] ** 2 + mix.r[i] ** 2 - (i >= win ? mix.l[i - win] ** 2 + mix.r[i - win] ** 2 : 0)
    top = Math.max(top, run)
  }
  const loud = Math.sqrt(top / win / 2), gain = Math.min(PEAK / mix.peak, LOUD / loud), tmp = join(tmpdir(), `fanfare${k}.wav`)
  writeFileSync(tmp, wav([mix.l, mix.r], gain, SR))
  if (!dry) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-c:a', 'libvorbis', '-q:a', '6', join(import.meta.dirname, `${k}.ogg`)])
  console.log(k, cue.name, (n / SR).toFixed(2) + ' s', 'gain', gain.toFixed(2), 'peak', (20 * Math.log10(mix.peak * gain)).toFixed(1), 'dB', 'limit', PEAK / mix.peak < LOUD / loud ? 'peak' : 'loud', ((Date.now() - t0) / 1000).toFixed(1) + ' s', JSON.stringify(mix.stems), tmp)
}
