import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { render, SR } from '../../audio/band/engine.mjs'
import { wav } from '../../audio/chip/wav.mjs'
import OPENINGS from './openings.mjs'

const LEN = 30 * SR, FADE = 1.5 * SR, pick = [...(process.argv[2] ?? '0123')].map(Number)
const base = render(OPENINGS[0]), gain = Math.min(.89 / base.peak, .07 / base.rms, OPENINGS[0].top / base.loud)

for (const n of pick) {
  const mix = n ? render(OPENINGS[n]) : base, tmp = join(tmpdir(), `title${n}.wav`)
  const clip = [mix.l, mix.r].map(c => c.slice(0, LEN).map((x, i) => x * Math.min(1, (LEN - i) / FADE) ** 2))
  writeFileSync(tmp, wav(clip, gain, SR))
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-q:a', '5', '-c:a', 'libvorbis', join(import.meta.dirname, `${n}.ogg`)])
  console.log(n, JSON.stringify(mix.stems), tmp)
}
