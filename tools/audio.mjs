import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { render as band, SR } from '../audio/band/engine.mjs'
import { parse, WHOLE } from '../audio/chip/mml.mjs'
import { render } from '../audio/chip/synth.mjs'
import { SR as CHIP } from '../audio/chip/tables.mjs'
import { wav } from '../audio/chip/wav.mjs'

const root = join(import.meta.dirname, '..'), songs = join(root, 'audio/songs'), out = join(root, 'assets/audio')
const only = process.argv[2] ?? '', PEAK = .89, LOUD = .07, FADE = 12, tmp = join(tmpdir(), 'chip.wav')
if (!only) rmSync(join(out, 'soundtrack'), { recursive: true, force: true })
mkdirSync(join(out, 'soundtrack'), { recursive: true })

function check(s, name, bar) {
  return ['intro', 'loop'].map(part => {
    const ends = Object.keys(s.loop).map(k => {
      const p = parse(s[part][k], k === 'n', bar)
      if (p.bad.length) console.log(name, part, k, 'bars off at', p.bad.join(' '))
      return p.end
    })
    if (new Set(ends).size > 1) console.log(name, part, 'lengths differ', ends.map(e => e / bar).join(' '))
    return ends[0]
  })
}

function chip(s, name) {
  const bar = WHOLE / 4 * s.beats, [intro, loop] = check(s, name, bar)
  const src = Object.fromEntries(Object.keys(s.loop).map(k => [k, s.intro[k] + s.loop[k].repeat(2)]))
  return render(s, src, (intro + loop + s.tail * bar) / 48 * 60 / s.bpm, s.fade ?? FADE)
}

for (const file of readdirSync(songs)) {
  if (!file.includes(only)) continue
  const s = (await import(pathToFileURL(join(songs, file)))).default, name = file.replace('.mjs', ''), mix = s.parts ? band(s) : chip(s, name), rate = s.parts ? SR : CHIP
  writeFileSync(tmp, wav([mix.l, mix.r], Math.min(PEAK / mix.peak, LOUD / mix.rms, s.top ? s.top / mix.loud : 9), rate))
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, ...(s.parts ? ['-q:a', '5'] : ['-ar', '32000', '-q:a', '3']), '-c:a', 'libvorbis', '-metadata', `title=${s.title}`, join(out, 'soundtrack', name + '.ogg')])
  console.log(name, Math.round(mix.l.length / rate) + ' s')
}
rmSync(tmp, { force: true })
