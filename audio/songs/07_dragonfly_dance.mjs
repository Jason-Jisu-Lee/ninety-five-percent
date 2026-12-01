const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['pk', 2800, 1, -3], ['lp', 3300, .7], ['hp', 70, .7]]
const thumb = bars => bars.map(b => b.split(' ')).map(([o, first, ...rest]) => `| ${o} v9 ${first} v6 ${rest.join(' ')}`).join('\n')
const A = `
| o4 b4. >d f+4 e d
| o4 b2 g4 a4
| o5 c4. e g4 e4
| o5 f+4. e d4 c4`
const A2 = `
| o4 b4. >d f+4 e d
| o4 b4. a g4 a4
| o5 c4. e g4 e4
| o5 f+4. e d c <b a`
const B = `
| o5 e4. d c4 <b4
| o5 d2 <a4 b4
| o5 c4. <b a4 >e4
| o5 d2 ^8 c <b a`
const B2 = `
| o5 e4. d c4 <b4
| o5 d2 <a4 b4
| o5 c4. <b a4 >e4
| o5 d2. r4`
const B3 = `
| o5 e4. g f+4 e4
| o5 d2 <a4 b4
| o5 c4. <b a4 >e4
| o5 d2 ^8 e d c`
const low = thumb(['o2 g >d b >d f+ d <b d', 'o2 e b >g b >d <b g <b', 'o2 a >e >c e g e c <e', 'o2 d a >e a >c <a f+ <a'])
const lowB = thumb(['o3 c g >e g >c <g e <g', 'o2 b >f+ >d f+ a f+ d <f+', 'o2 a >e >c e g e c <e', 'o2 d a >g a >c <a f+ <a'])
const half = thumb(['o2 g >d b >d f+ d <b d', 'o2 e b >g b >d <b g <b'])
const walk = `
| o2 g4 ^8. g16 r8 g4 f+8
| o2 e4 ^8. e16 r8 e4 g8
| o2 a4 ^8. a16 r8 a4 e8
| o2 d4 ^8. d16 r8 d4 f+8`
const walkB = `
| o3 c4 ^8. c16 r8 c4 c8
| o2 b4 ^8. b16 r8 b4 b8
| o2 a4 ^8. a16 r8 a4 e8
| o2 d4 ^8. d16 r8 d4 f+8`
const ka = '| K r r r r r r K r r K r r r r r', kb = '| K r r K r r r r r K K r r r r K', sa = '| r4 S4 r4 S4', sc = '| r4 S4 r4 S8 S16 S16'
const ha = '| [v5 H r v3 H r]4', hb = '| v5 H r v3 H r v5 H r v3 H v2 H v5 H r v3 H r v5 H r v3 H r', hc = '| [v5 H r v3 H r]3 v5 H r v4 O r'
const pad = `
| {ga>e}1
| {f+a>d}1
| {eg>c}1
| {eg>c}2 {f+a>c}2`
const inner = `
| o4 g2 e2
| o4 f+2 d2
| o4 e2 g2
| o4 f+2. r4`

export default {
  title: 'Dragonfly Dance',
  bpm: 90,
  swing: .56,
  own: true,
  fade: 12,
  curve: 2,
  tail: .5,
  top: .095,
  tone: 4800,
  rt: 2.2,
  parts: {
    ga: {
      inst: 'guitar', opts: { ring: .9, bright: .42 }, gain: 3, pan: .1, rev: .3, del: .08, late: .004, eq: guitarEq, mml: `v8 q8 l8 ${A}
v10 ${A} ${A2} ${B} ${B2}
v9 ${A}
v11 ${B} ${B3}
v10 ${A}
| o4 b4. >d f+4 e d
| o4 b4. a g4 a4 |`,
    },
    gb: {
      inst: 'guitar', opts: { ring: 1.2, bright: .3 }, gain: 1.4, pan: -.06, rev: .25, eq: guitarEq, human: [.007, .1], mml: `q8 l8
${low}
${low}
${low}
${lowB}
${lowB}
${low}
${lowB}
${lowB}
${low}
${half} |`,
    },
    f: {
      inst: 'flute', gain: .34, pan: -.12, rev: .46, del: .06, late: .012, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `v6 q8 l8
[| r1]24 ${B} ${B3}
[| r1]6 |`,
    },
    c: {
      inst: 'vibes', gain: .5, pan: .34, rev: .42, eq: [['lp', 4000, .7]], mml: `v5 q8 l8
[| r1]12 ${inner} ${inner}
[| r1]4 ${inner} ${inner}
[| r1]6 |`,
    },
    e: {
      inst: 'ep', gain: .26, pan: -.25, spread: .25, rev: .3, strum: .012, trem: .14, eq: [['lp', 3800, .7]], mml: `v6 q8 l8 o3
[| r1]12 ${pad} ${pad}
[| r1]4 ${pad} ${pad}
[| r1]6 |`,
    },
    w: {
      inst: 'bass', gain: .45, rev: .04, late: .004, human: [.004, .06], mml: `v8 q8 l16
| o2 g1 | o2 e1 | o2 a1 | o2 d1
v10 ${walk} ${walk} ${walkB} ${walkB}
| o2 g1 | o2 e1
| o2 a4 ^8. a16 r8 a4 e8
| o2 d4 ^8. d16 r8 d4 f+8 ${walkB} ${walkB} ${walk}
| o2 g4 ^8. g16 r8 g4 f+8
| o2 e4 ^8. e16 r8 e4 g8 |`,
    },
    k: {
      inst: 'kit', gain: .8, rev: .06, human: [.003, .08], mml: `v10 l16
[| r1]4
[${ka} ${kb}]8
[| r1]2 ${ka} ${kb}
[${ka} ${kb}]7 |`,
    },
    s: {
      inst: 'kit', gain: 1.3, rev: .16, late: .012, human: [.004, .1], mml: `v9 l16
[| r1]3 | r2. r8 v6 S16 S16
v9 [[${sa}]3 ${sc}]4
[| r1]2 ${sa} ${sc}
[[${sa}]3 ${sc}]2 [${sa}]6 |`,
    },
    h: {
      inst: 'kit', gain: 1.3, pan: .22, rev: .1, human: [.006, .18], mml: `l16
[| r1]4
[${ha} ${hb} ${ha} ${hc}]4
[| r1]2 ${ha} ${hc}
[${ha} ${hb} ${ha} ${hc}]3 ${ha} ${hb} |`,
    },
  },
}
