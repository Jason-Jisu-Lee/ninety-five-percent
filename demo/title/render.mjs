import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { render, SR } from '../../audio/band/engine.mjs'
import { wav } from '../../audio/chip/wav.mjs'
import OPENINGS from './openings.mjs'
import PIANO from './piano.mjs'

const LEN = 30 * SR, FADE = 1.5 * SR, pick = [...(process.argv[2] ?? '0123p')]
const level = mix => Math.min(.89 / mix.peak, .07 / mix.rms, PIANO.top / mix.loud)
const save = (name, chans, gain) => {
  const tmp = join(tmpdir(), `title${name}.wav`)
  writeFileSync(tmp, wav(chans, gain, SR))
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-q:a', '5', '-c:a', 'libvorbis', join(import.meta.dirname, `${name}.ogg`)])
  console.log(name, tmp)
}
let base

for (const n of pick) {
  if (n === 'p') {
    const mix = render(PIANO)
    save('piano', [mix.l, mix.r], level(mix))
    continue
  }
  base ??= render(OPENINGS[0])
  const mix = +n ? render(OPENINGS[n]) : base
  save(n, [mix.l, mix.r].map(c => c.slice(0, LEN).map((x, i) => x * Math.min(1, (LEN - i) / FADE) ** 2)), level(base))
}
