import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { render, SR } from '../../audio/band/engine.mjs'
import { parse } from '../../audio/chip/mml.mjs'
import { wav } from '../../audio/chip/wav.mjs'

const here = import.meta.dirname, out = join(tmpdir(), 'lair'), demo = join(here, '../sounds')
const which = process.argv[2] ?? '1234', mode = process.argv[3] ?? 'all', NAMES = 'c c+ d d+ e f f+ g g+ a a+ b'.split(' ')
const name = m => NAMES[m % 12] + (Math.floor(m / 12) - 1)
mkdirSync(out, { recursive: true })
mkdirSync(demo, { recursive: true })

function lint(song) {
  const grid = {}
  let ok = true
  const ends = Object.entries(song.parts).map(([key, p]) => {
    const r = parse(p.mml, p.inst === 'kit', 192)
    if (r.bad.length) ok = console.log('  bars off', key, r.bad.join(' '))
    if (p.inst !== 'kit') {
      const all = r.notes.flatMap(n => [n.m].flat())
      console.log('  range', key, name(Math.min(...all)), name(Math.max(...all)))
      for (const n of r.notes) for (const m of [n.m].flat()) for (let t = n.t; t < n.t + n.d; t += 12) (grid[t] ??= []).push([key, m])
    }
    return r.end / 192
  })
  if (new Set(ends).size > 1) ok = console.log('  lengths differ', ends.join(' '))
  const seen = {}
  for (const [t, list] of Object.entries(grid)) for (const [ka, a] of list) for (const [kb, b] of list) if (a < b && (b - a) % 12 === 1) {
    const id = [ka, a, kb, b].join(' ')
    const run = seen[id]
    if (run && run.to === +t - 12) run.to = +t
    else seen[id + ' @' + t] = seen[id] = { from: +t, to: +t, id }
  }
  for (const r of new Set(Object.values(seen))) if (r.to - r.from >= 12) {
    const [ka, a, kb, b] = r.id.split(' ')
    console.log(`  rub bar ${Math.floor(r.from / 192) + 1} beat ${(r.from % 192 / 48 + 1).toFixed(2)} for ${(r.to - r.from + 12) / 48} beats: ${ka} ${name(+a)} against ${kb} ${name(+b)}`)
  }
  return ok !== undefined || ok
}

for (const id of which.includes(',') ? which.split(',').filter(Boolean) : which) {
  const song = (await import(`./songs/${id}.mjs`)).default
  console.log(id, song.title)
  lint(song)
  if (mode === 'lint') continue
  const mix = render(song), gain = Math.min(.89 / mix.peak, .07 / mix.rms, (song.top ?? 9) / mix.loud), file = join(out, `lair${id}.wav`)
  console.log('  stems dB', JSON.stringify(mix.stems), 'peak', mix.peak.toFixed(2), 'rms', mix.rms.toFixed(3), 'gain', gain.toFixed(2), 'loudest 3 s', (mix.loud * gain).toFixed(3), 'seconds', Math.round(mix.l.length / 44100))
  writeFileSync(file, wav([mix.l, mix.r], gain, SR))
  if (mode !== 'wav') execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file, '-c:a', 'libvorbis', '-q:a', '5', join(demo, `lair${id}.ogg`)])
}
