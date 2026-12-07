const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['pk', 2800, 1, -3], ['lp', 3300, .7], ['hp', 70, .7]]
const hook = `
| o5 f+4. e4. d4
| o5 e4. c+4. <a b
| o5 c+4. f+4. e4
| o5 d2. f+ a`
const chorus = `${hook}
| o5 b4. a4. g4
| o5 a4. g4. e f+
| o5 g4. f+4. e4
| o5 d1`
const sung = `
| o5 {<a>f+}4. {<b>e}4. {<b>d}4
| o5 {c+e}4. {<a>c+}4. <a b
| o5 {<a>c+}4. {<a>f+}4. {c+e}4
| o5 d2. f+ a
| o5 {d b}4. {f+a}4. {<b>g}4
| o5 {c+a}4. {eg}4. e f+
| o5 {<b>g}4. {<a>f+}4. {c+e}4
| o5 d1`
const verse = `
| r4 o5 d4 f+4. e
| o5 e2 r8 c+ e a
| o5 b4. a f+4 d4
| o5 c+2. r4
| r4 o5 d4 g4. f+
| o5 f+2 r8 d f+ a
| o5 b4. a g4 e4
| o5 e2. r4`
const rise = `
| o5 e4 g b4 a g e
| o5 f+4 a >c+4 <b a f+
| o5 g4 b >d4 c+ <b g
| o5 a2 r8 <a b >d`
const low = x => x.replaceAll('o5', 'o4')
const hold = x => `| ${x}2 ^8 ${x}8 ^4`, D = '{f+ab>e}', A = '{eab>c+}', Fm = '{a>c+e}', Bm = '{a>df+}', G = '{gb>de}', GM = '{gb>df+}', Em = '{gb>d}', A7 = '{g>c+e}'
const four = `${hold(GM)} ${hold(A)} ${hold(Fm)} ${hold(Bm)}`
const under = `${hold(D)} ${hold(A)} ${hold(Bm)} ${hold('{ef+a>c+}')} ${hold(G)} ${hold('{f+a>de}')} ${hold(G)} ${hold(G)}`
const lift = `${hold(Em)} ${hold(Fm)} ${hold(G)} ${hold(G)}`
const top = `${four} ${hold(G)} ${hold(A7)}
| ${Em}2 ${A7}2 ${hold(D)}`
const b = (x, y = x) => `| ${x}4 ^8. ${x}16 r8 ${x}4 ${y}8`
const bFour = `${b('o2 g')} ${b('o2 a')} ${b('o2 f+')} ${b('o1 b')}`
const bVerse = `${b('o2 d')} ${b('o2 c+')} ${b('o1 b')} ${b('o1 a')} ${b('o2 g')} ${b('o2 f+')} ${b('o2 e')} ${b('o1 a')}`
const bTop = `${bFour} ${b('o2 g')} ${b('o2 a')}
| o2 e4 ^8. e16 r8 o1 a4 a8 ${b('o2 d', 'o1 a')}`
const air = `
| o4 b1
| o4 a1
| o4 e1
| o4 f+1
| o4 d1
| o4 e1
| o4 d2 c+2
| o4 a1`
const ka = '| K r r r r r K r r r K r r r r r', kb = '| K r r r r r r K r K r r r r r K', sa = '| r4 S4 r4 S4', sc = '| r4 S4 r4 S8 S16 S16'
const ha = '| [v5 H r v3 H r]4', hb = '| v5 H r v3 H r v5 H r v3 H v2 H v5 H r v3 H r v5 H r v3 H r', hc = '| [v5 H r v3 H r]3 v5 H r v4 O r'
const guitar = { inst: 'guitar', opts: { ring: .9, bright: .42 }, gain: 3.2, pan: .2, rev: .32, del: .08, late: .004, eq: guitarEq }
const piano = { inst: 'piano', gain: 2.8, pan: .05, rev: .3, del: .08, opts: { pedal: .15 }, eq: [['pk', 1800, .9, -3], ['lp', 3400, .7]], human: [.007, .1] }
const keys = { ...piano, opts: { pedal: .35 }, eq: [['pk', 1800, .9, -4], ['lp', 2600, .7]] }
const bass = { inst: 'bass', gain: .45, rev: .04, late: .004, human: [.004, .06] }
const kick = { inst: 'kit', gain: .8, rev: .06, human: [.003, .08] }
const snare = { inst: 'kit', gain: 1.3, rev: .16, late: .012, human: [.004, .1] }
const hat = { inst: 'kit', gain: 1.3, pan: .22, rev: .1, human: [.006, .18] }

export default {
  title: 'Raising a Dragonfly',
  bpm: 92,
  swing: .58,
  own: true,
  fade: 12,
  curve: 2,
  tail: .5,
  top: .095,
  tone: 4800,
  rt: 2.3,
  parts: {
    f: {
      inst: 'flute', gain: .4, pan: .05, rev: .48, del: .1, late: .012, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `v0 q8 l8
[| r1]4 ${verse} ${rise} ${chorus}
[| r1]8
v10 ${chorus}
[| r1]4 |`,
    },
    g: {
      ...guitar, mml: `v0 q8 l8 ${low(hook)}
[| r1]28
v8 ${low(chorus)}
v10 ${low(hook)} |`,
    },
    r: {
      ...piano, mml: `v9 q8 l8
[| r1]24
| r4 o5 f+ a b4 a f+
| o5 e4. c+ e4 <a4
| r o5 d f+ a b4 >d4
| o6 c+4. <a f+4 e4
| r4 o5 d e g4 b4
| o5 a4. f+ d4 <a4
| r o5 e g b a4 g4
| o5 e2 r8 <a b >d
[| r1]12 |`,
    },
    c: {
      inst: 'vibes', gain: .55, pan: .34, rev: .45, eq: [['lp', 4000, .7]], mml: `v7 q8 l8
[| r1]16 ${air}
[| r1]8 ${air}
[| r1]4 |`,
    },
    p: {
      inst: 'ep', gain: .3, pan: -.16, spread: .25, rev: .3, strum: .012, trem: .14, late: .006, eq: [['lp', 3800, .7]], mml: `v0 q8 l8 o3
${four}
v7 ${under} ${lift} ${top} ${under} ${top} ${four} |`,
    },
    w: {
      ...bass, mml: `v0 q8 l16
| o2 g1 | o2 a1 | o2 f+1 | o1 b2. a4
v10 ${bVerse} ${b('o2 e')} ${b('o2 f+')} ${b('o2 g')} ${b('o2 a')} ${bTop} ${bVerse} ${bTop} ${bFour} |`,
    },
    k: {
      ...kick, mml: `v10 l16
[| r1]4
[${ka} ${kb}]20 |`,
    },
    s: {
      ...snare, mml: `v9 l16
[| r1]3 | r2. r8 v6 S16 S16
v9 [[${sa}]3 ${sc}]9 [${sa}]4 |`,
    },
    h: {
      ...hat, mml: `l16
[| [v0 H r v0 H r]4]4
[${ha} ${hb} ${ha} ${hc}]10 |`,
    },
    g2: {
      ...guitar, gain: .9, strum: .018, mml: `q8 l8 o3
| v3 {gb>df+}4 {>df+}4. v4 {gb>df+}4.
| {eab>c+}4 v5 {ab>c+}4. {eab>c+}4.
| {a>c+e}4 {>c+e}4. {a>c+e}4.
| {a>df+}4 v7 {>df+}4. {a>df+}4. |`,
    },
    w2: {
      ...bass, mml: `q7 l8
| o2 v3 g g v4 g g g g g g
| o2 v5 a a a a a a v6 a a
| o2 f+ f+ v7 f+ f+ f+ f+ f+ f+
| o1 b v8 b b b b b b a |`,
    },
    k2: {
      ...kick, gain: .6, mml: `l16
| r1
| v3 K r r r r r v5 K r r r r r r r r r
| K r r r r r v7 K r r r K r r r r r
| K r r r r r r v8 K r K r r r r r K |`,
    },
    s2: {
      ...snare, gain: .87, mml: `l16
| r1
| r1
| r4 v3 S4 r4 S4
| r4 v8 S4 r4 S8 r8 |`,
    },
    h2: {
      ...hat, mml: `l16
| [v2 H r v1 H r]4
| [v3 H r v2 H r]4
| [v4 H r v2 H r]4
| [v5 H r v3 H r]3 v5 H r v4 O r |`,
    },
    t0: {
      ...keys, mml: `q8 l8
| o5 v4 f+4. e4. d4
| o5 e4. v5 c+4. <a b
| o5 c+4. v8 f+4. e4
| o5 d2. f+ a |`,
    },
    u0: {
      ...keys, pan: -.14, mml: `q8 l8
[| r1]3 | r4 o4 v5 f+ a v7 b a r4 |`,
    },
    t: {
      ...keys, mml: `q8 l8
[| r1]4
v9 ${verse} ${rise}
v8 ${sung}
[| r1]20 |`,
    },
    u: {
      ...keys, pan: -.14, mml: `v5 q8 l8
[| r1]5
| r8 o4 a >c+ <a r2
| r1 | r4 o4 a f+ a b >c+ <a
| r1 | r8 o4 a >d <a r2
| r1 | r4 o4 b g b >d <b a
[| r1]3 | r8 o5 e d <b r2
[| r1]3 | r4 o4 a b a f+ r4
[| r1]3 | r8 o4 a f+ a b4 a4
[| r1]20 |`,
    },
  },
}
