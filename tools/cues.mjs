import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { INST, render, SR } from '../audio/band/engine.mjs'
import { parse } from '../audio/chip/mml.mjs'
import { wav } from '../audio/chip/wav.mjs'
import CUES from '../audio/cues/molt.mjs'
import { ORCH, reseed } from '../audio/orch/engine.mjs'

Object.assign(INST, ORCH)
const LEN = 10 * SR, LUFS = -16, CEIL = .8, dir = process.argv[3] ?? join(import.meta.dirname, '../lairAnimationSound')
const pick = (process.argv[2] ?? '').split(',').map(Number).filter(k => CUES[k - 1])
if (!pick.length) console.log('node tools/cues.mjs 1,7 [folder]')
mkdirSync(dir, { recursive: true })
const meter = f => spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr
const last = (log, re) => +[...log.matchAll(re)].at(-1)[1]

function limit([l, r], ceil) {
  const n = l.length, L = Math.round(.005 * SR), rel = Math.exp(-1 / (.15 * SR)), ring = new Float32Array(L).fill(1)
  const need = l.map((x, i) => ceil / Math.max(Math.abs(x), Math.abs(r[i]), ceil))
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
  const cue = CUES[k - 1], end = Math.max(...Object.values(cue.parts).map(p => parse(p.mml).end)) * 60 / cue.bpm / 48
  reseed(k * 7919)
  const t0 = Date.now(), all = render({ ...cue, tail: LEN / SR - end }), mix = [all.l.slice(0, LEN), all.r.slice(0, LEN)], tmp = join(tmpdir(), `molt${k}.wav`), ogg = join(dir, `${k}_${cue.name.toLowerCase()}.ogg`)
  let gain = CEIL / Math.max(...mix.map(c => c.reduce((a, x) => Math.max(a, Math.abs(x)), 0))), cut = 1
  for (let pass = 0; pass < 6; pass++) {
    const out = mix.map(c => c.map(x => x * gain))
    cut = limit(out, CEIL)
    writeFileSync(tmp, wav(out, 1, SR))
    const off = LUFS - last(meter(tmp), /I:\s+(-?[\d.]+) LUFS/g)
    if (Math.abs(off) < .05) break
    gain *= 10 ** (off / 20)
  }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-c:a', 'libvorbis', '-q:a', '6', ogg])
  const log = meter(ogg)
  console.log(k, cue.name, last(log, /I:\s+(-?[\d.]+) LUFS/g), 'LUFS', 'true peak', last(log, /Peak:\s+(-?[\d.]+) dBFS/g), 'limiter', (20 * Math.log10(cut)).toFixed(1), 'dB', ((Date.now() - t0) / 1000).toFixed(0) + ' s', tmp)
}
