const C = '{b->eg}', F = '{a>e-g}', A = '{g>c+e}', D = '{fa>c}', G = '{fb>d}'
const one = x => `| ${x}4. ${x}8 r2`, two = x => `| r4 ${x}4 r8 ${x}8 r4`
const comp = `${one(C)} ${two(F)} ${one(C)} ${two(C)} ${one(F)} ${two(F)} ${one(C)} ${one(A)} ${one(D)} ${two(G)}
| ${C}4. ${A}8 ^2
| ${D}4. ${G}8 ^2`
const head = `
| r o4 g b- >c e-16 e16 ^8 c4
| r o5 c <a f e-4 f4
| r o4 g b- >c e-16 e16 ^8 g4
| o5 e-16 e16 ^8 c <b- g2
| r o5 c e- f a-16 a16 ^8 f4
| r o5 f e- c <a4 >c4
| r o4 g b- >c e-16 e16 ^8 c4
| o5 c+4. e g4 e4`
const tail = `
| o5 e4. d <a2
| r o4 b >d f a-16 g16 ^8 f4
| o5 e4 c4 <a4 >c+4
| o5 d4 f4 <b2`
const walk = `
| o3 c4 e4 g4 a4
| o2 f4 a4 >c4 e-4
| o3 c4 e4 g4 e4
| o3 c4 <b-4 g4 e4
| o2 f4 g4 a4 >c4
| o3 e-4 c4 <a4 f+4
| o3 c4 <b-4 g4 e4
| o2 a4 >c+4 e4 <a4`
const turn = `
| o2 d4 f4 a4 >c4
| o2 g4 b4 >d4 f4
| o3 c4 e4 <a4 >c+4
| o3 d4 <a4 g4 b4`
const ka = '| K r r r r r r r r r K r r r r r', kb = '| K r r r r r r K r r K r r r r r', sa = '| r4 S4 r4 S4', sc = '| r4 S4 r4 S8 S16 S16'
const ride = '| [v5 H4 v5 H8 v3 H8]2', skip = '| v5 H4 v5 H8 v3 H8 v5 H8 v2 H8 v5 H8 v3 H8'

export default {
  title: 'Lucky Streak',
  bpm: 100,
  swing: .64,
  feel: 48,
  own: true,
  fade: 12,
  curve: 2,
  tail: .5,
  top: .095,
  tone: 4800,
  rt: 2.1,
  parts: {
    v: {
      inst: 'vibes', gain: .56, pan: .18, rev: .4, del: .08, eq: [['lp', 4000, .7]], human: [.007, .1], mml: `k-2 v10 q8 l8
[| r1]4 ${head} ${tail}
v9 ${head} ${tail}
[| r1]12
v10 ${head} |`,
    },
    f: {
      inst: 'flute', gain: .4, pan: -.1, rev: .45, del: .08, late: .012, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `k-2 v8 q8 l8
[| r1]16 ${head} ${tail}
[| r1]12
v8 ${head} |`,
    },
    r: {
      inst: 'piano', gain: 2.5, pan: .05, rev: .3, del: .08, opts: { pedal: .15 }, eq: [['pk', 1800, .9, -3], ['lp', 3400, .7]], human: [.007, .1], mml: `k-2 v9 q8 l8
[| r1]28
| r4 o5 e- e g4 e16 e-16 c
| o5 f4 e- c <a4 r4
| r o5 c e- e g b- g e
| o5 c4. <b- g4 r4
| r4 o5 a16 >c16 ^8 <a f e-4
| o5 f e- c <a >c e- f4
| o5 g4. e c4 <g4
| o4 a >c+ e g e4 c+4
| o5 d4. f a4 f4
| o5 g f d <b >d f a-4
| o5 g4 e4 c+4 e4
| o5 d f a f b4 g4
[| r1]8 |`,
    },
    p: {
      inst: 'ep', gain: .3, pan: -.2, spread: .25, rev: .28, strum: .01, trem: .14, late: .006, eq: [['lp', 3800, .7]], mml: `k-2 v6 q8 l8 o3
${one(C)} ${one(A)} ${one(D)} ${two(G)}
v7 ${comp} ${comp}
v8 ${comp}
v7 ${one(C)} ${two(F)} ${one(C)} ${two(C)} ${one(F)} ${two(F)} ${one(C)} ${one(A)} |`,
    },
    w: {
      inst: 'bass', gain: .47, rev: .04, human: [.005, .07], mml: `k-2 v10 q8 l8
| o3 c4 <b-4 a4 g4
| o2 a4 >c+4 e4 <a4
| o2 d4 f4 a4 >c4
| o2 g4 b4 >d4 f4 ${walk} ${turn} ${walk} ${turn} ${walk} ${turn} ${walk} |`,
    },
    k: {
      inst: 'kit', gain: .8, rev: .06, human: [.003, .08], mml: `v10 l16
[| r1]4
[${ka} ${kb}]22 |`,
    },
    s: {
      inst: 'kit', gain: 1.3, rev: .16, late: .012, human: [.004, .1], mml: `v9 l16
[| r1]3 | r2. r8 v6 S16 S16
v9 [[${sa}]3 ${sc}]9 [${sa}]8 |`,
    },
    h: {
      inst: 'kit', gain: 1.7, pan: .22, rev: .1, human: [.006, .18], mml: `l16
[${ride} ${skip}]24 |`,
    },
  },
}
