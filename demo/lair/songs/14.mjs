const riff = '| o2 d a >c d f d c <a', rest = '| o2 d2 ^8 r4.', lift = '| o2 d2 r a >c <a'
const run = `${riff} ${rest} ${riff} ${lift}`
const what = '| r1 | r4 {ea>dgb}4. {dg>cfa}8 ^4'
const tune = `
| r1
| r2 o5 a4. g
| o5 f2. d4
| r2 o5 e4. f
| o5 g2. e4
| r2 o5 a4. >c
| o5 b2. g4
| o5 a1`
const fills = `
| r1
| o5 d c <a4 r2
| r1
| o4 a >c d4 r2
| r1
| o5 d f e4 r2
| r1
| r1`
const ka = '| K r r r r r r r r r K r r r r r', kb = '| K r r K r r r r r r K r r r r K', sa = '| r4 S4 r4 S4', sc = '| r4 S4 r4 S8 S16 S16'
const ride = '| [v5 H r r r v5 H r r v3 H]2', skip = '| v5 H r r r v5 H r v2 H v3 H v5 H r r r v5 H r r v3 H'

export default {
  title: 'Easy Does It',
  bpm: 92,
  swing: .58,
  own: true,
  fade: 12,
  curve: 2,
  tail: .5,
  top: .095,
  tone: 4800,
  rt: 2.2,
  parts: {
    v: {
      inst: 'vibes', gain: .7, pan: .2, rev: .42, del: .1, eq: [['lp', 4000, .7]], human: [.007, .1], mml: `k-2 v10 q8 l8
[| r1]4 ${tune}
v9 ${tune}
k-1 ${tune}
k-2 v10 ${tune}
| r1
| r2 o5 a4. g
| o5 f2. d4
| r2 o5 e4. f
| o5 g2. e4
| r1 |`,
    },
    f: {
      inst: 'flute', gain: .42, pan: -.1, rev: .46, del: .1, late: .012, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `k-2 v8 q8 l8
[| r1]12 ${tune}
k-1 v9 ${tune}
k-2 ${tune}
[| r1]6 |`,
    },
    r: {
      inst: 'piano', gain: 2.6, pan: .04, rev: .3, del: .08, opts: { pedal: .15 }, eq: [['pk', 1800, .9, -3], ['lp', 3400, .7]], human: [.007, .1], mml: `k-2 v7 q8 l8
[| r1]12 ${fills}
k-1 ${fills}
k-2 ${fills}
[| r1]6 |`,
    },
    p: {
      inst: 'ep', gain: .32, pan: -.2, spread: .25, rev: .3, strum: .012, trem: .14, late: .006, eq: [['lp', 3800, .7]], mml: `k-2 v7 q8 l8 o3
[${what}]10
k-1 [${what}]4
k-2 [${what}]7 |`,
    },
    w: {
      inst: 'bass', gain: .5, rev: .04, late: .003, human: [.004, .07], mml: `k-2 v10 q8 l8
[${run}]5
k-1 [${run}]2
k-2 [${run}]3 ${riff} ${rest} |`,
    },
    k: {
      inst: 'kit', gain: .8, rev: .06, human: [.003, .08], mml: `v10 l16
[| r1]2
[${ka} ${kb}]20 |`,
    },
    s: {
      inst: 'kit', gain: 1.3, rev: .16, late: .012, human: [.004, .1], mml: `v9 l16
| r1 | r2. r8 v6 S16 S16
v9 ${sa} ${sc} [[${sa}]3 ${sc}]8 [${sa}]6 |`,
    },
    h: {
      inst: 'kit', gain: 1.3, pan: .22, rev: .1, human: [.006, .18], mml: `l16
[${ride} ${skip}]21 |`,
    },
  },
}
