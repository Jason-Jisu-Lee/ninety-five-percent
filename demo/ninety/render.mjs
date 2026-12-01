import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parse } from '../../audio/chip/mml.mjs'
import { render } from '../../audio/chip/synth.mjs'
import { wav } from '../../audio/chip/wav.mjs'
import song from '../../audio/songs/02_ninety_five.mjs'
import intros from './intros.mjs'

const out = join(tmpdir(), 'ninety'), demo = join(import.meta.dirname, '../sounds'), BAR = 192, SECONDS = 12 * 4 * 60 / song.bpm
mkdirSync(out, { recursive: true })
;[song.intro, ...intros].forEach((intro, i) => {
  const ends = Object.keys(song.loop).map(k => {
    const p = parse(intro[k], k === 'n', BAR)
    if (p.bad.length) console.log(i, k, 'bars off at', p.bad.join(' '))
    return p.end / BAR
  })
  if (new Set(ends).size > 1) console.log(i, 'lengths differ', ends.join(' '))
  const mix = render(song, Object.fromEntries(Object.keys(song.loop).map(k => [k, intro[k] + song.loop[k]])), SECONDS, 3), file = join(out, `nf${i}.wav`)
  writeFileSync(file, wav([mix.l, mix.r], Math.min(.89 / mix.peak, .07 / mix.rms)))
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file, '-ar', '32000', '-c:a', 'libvorbis', '-q:a', '3', join(demo, `nf${i}.ogg`)])
  console.log(i, 'peak', mix.peak.toFixed(2), 'rms', mix.rms.toFixed(3))
})
