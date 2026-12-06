import { execFileSync, spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { INST, render, SR } from '../../audio/band/engine.mjs'
import { wav } from '../../audio/chip/wav.mjs'
import CUES from './cues.mjs'
import { ORCH, reseed } from './orch.mjs'

Object.assign(INST, ORCH)
const pick = [...(process.argv[2] ?? '12345')].map(Number), dry = process.argv.includes('dry'), PEAK = .84, LUFS = -16, CUT = 4.5
const lufs = f => +[...spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)[1]

function limit([l, r], ceil) {
  const n = l.length, L = Math.round(.005 * SR), rel = Math.exp(-1 / (.15 * SR)), ring = new Float32Array(L).fill(1)
  const need = l.map((x, i) => Math.min(1, ceil / (Math.max(Math.abs(x), Math.abs(r[i])) || 1)))
  let held = 1, sum = L, low = 1
  for (let i = 0; i < n; i++) {
    let m = 1
    for (let j = i; j < i + L && j < n; j++) m = Math.min(m, need[j])
    held = Math.min(m, 1 - (1 - held) * rel)
    sum += held - ring[i % L]
    ring[i % L] = held
    l[i] *= sum / L
    r[i] *= sum / L
    low = Math.min(low, sum / L)
  }
  return low
}

for (const k of pick) {
  const cue = CUES[k - 1], t0 = Date.now(), tmp = join(tmpdir(), `molt${k}.wav`)
  reseed(23757)
  const mix = render(cue)
  let gain = PEAK / mix.peak, cut = 1, off = 0
  for (let pass = 0; pass < 4; pass++) {
    const out = [mix.l, mix.r].map(c => c.map(x => x * gain))
    cut = limit(out, PEAK)
    writeFileSync(tmp, wav(out, 1, SR))
    off = Math.min(LUFS - lufs(tmp), CUT + 20 * Math.log10(cut))
    if (Math.abs(off) < .1) break
    gain *= 10 ** (off / 20)
  }
  if (!dry) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-c:a', 'libvorbis', '-q:a', '6', join(import.meta.dirname, `${k}.ogg`)])
  console.log(k, cue.name, (mix.l.length / SR).toFixed(2) + ' s', lufs(tmp), 'LUFS', 'limiter', (20 * Math.log10(cut)).toFixed(1), 'dB', ((Date.now() - t0) / 1000).toFixed(1) + ' s', JSON.stringify(mix.stems), tmp)
}
