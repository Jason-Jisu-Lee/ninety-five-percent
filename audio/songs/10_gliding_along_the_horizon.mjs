const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['pk', 2800, 1, -3], ['lp', 3300, .7], ['hp', 70, .7]]
const hold = x => `| ${x}2 ^8 ${x}8 ^4`
const dusk = `${hold('{ceb}')} ${hold('{ceb}')} ${hold('{ceb}')} ${hold('{cea}')} ${hold('{cfa}')}
| {dfa}2 {dg+b}2`
const pad = `${dusk} ${hold('{ceg}')} ${hold('{dg+b}')}`
const line = `
| o4 a1
| o4 g+1
| o4 g1
| o4 f+1
| o4 f1
| o4 f2 e2`
const one = `
| r4 o5 e4 b4. a
| o5 g+2. e4
| r4 o5 e4 g4. e
| o5 f+2. d4
| r4 o5 c4 e4. a
| o5 f2 e4 d4
| o5 c2. <b4
| o4 b2 >d4 <g+4`
const two = `
| r4 o5 e4 a4. b
| o5 g+2. b4
| r4 o5 a4 g4. e
| o5 f+2 a2
| r4 o5 a4 >c4. <a
| o5 f2 e4 g+4`
const pick = `
| o3 a >e a b >e <b a e
| o3 a >e g+ b >e <b g+ e
| o3 a >e g b >e <b g e
| o3 a >d f+ a >e <a f+ d
| o3 a >c f a >c <a f c
| o3 b >d f a o3 b >e g+ >d`
const bA = '| o2 a4 ^8. a16 r8 a4 a8', low = `${bA} ${bA} ${bA}
| o2 d4 ^8. d16 r8 d4 e8
| o2 f4 ^8. f16 r8 f4 f8
| o2 b4 ^8. b16 r8 e4 e8`
const ka = '| K r r r r r r K r r K r r r r r', kb = '| K r r K r r r r r r K r r r r r', sa = '| r4 S4 r4 S4', sc = '| r4 S4 r4 S8 r16 S16'
const ha = '| [v5 H r v3 H r]4', hb = '| v5 H r v3 H r v5 H r v3 H v2 H v5 H r v3 H r v5 H r v3 H r', hc = '| [v5 H r v3 H r]3 v5 H r v4 O r'

export default {
  title: 'Gliding Along the Horizon',
  bpm: 88,
  swing: .57,
  own: true,
  fade: 12,
  curve: 2,
  tail: .5,
  top: .095,
  tone: 4800,
  rt: 2.5,
  parts: {
    f: {
      inst: 'flute', gain: .46, pan: .05, rev: .5, del: .12, late: .012, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `k-3 v9 q8 l8
[| r1]4 ${one}
v10 ${two}
| o5 a1
| r1
[| r1]8
v9 ${one} ${two} |`,
    },
    g: {
      inst: 'guitar', opts: { ring: .9, bright: .42 }, gain: 3.3, pan: .2, rev: .32, del: .08, late: .004, eq: guitarEq, mml: `k-3 v10 q8 l8
[| r1]20
| o5 g4. e d4 e4
| o5 d2. <b4
| o5 c4. e a4 g4
| o5 f+2. r4
| o5 a4. g e4 c4
| o5 d4. f a4 g4
| o5 e2. d4
| o5 e2 g+4 b4
v4 ${pick}
| o3 a >e a >c e c <a e
| o3 b >e g+ b >d <b g+ e ${pick} |`,
    },
    c: {
      inst: 'vibes', gain: .55, pan: .34, rev: .45, eq: [['lp', 4000, .7]], mml: `k-3 v7 q8 l8 ${line.split('\n').slice(0, 5).join('\n')} ${line}
| o4 e2 g2
| o4 g+2 b2 ${line}
| o4 e2 g2
| o4 g+2 b2
[| r1]8 ${line}
| o4 e2 g2
| o4 g+2 b2 ${line} |`,
    },
    p: {
      inst: 'ep', gain: .3, pan: -.16, spread: .25, rev: .3, strum: .012, trem: .14, late: .006, eq: [['lp', 3800, .7]], mml: `k-3 v6 q8 l8 o4
${hold('{ceb}')} ${hold('{ceb}')} ${hold('{ceb}')} ${hold('{cea}')}
v7 ${pad} ${pad}
${hold('{egb}')} ${hold('{dgb}')} ${hold('{ceg}')} ${hold('{cf+a}')} ${hold('{cea}')} ${hold('{dfb}')} ${hold('{egb}')} ${hold('{dg+b}')}
${pad} ${dusk} |`,
    },
    w: {
      inst: 'bass', gain: .45, rev: .04, late: .004, human: [.004, .06], mml: `k-3 v8 q8 l16
| o2 a1 | o2 a1 | o2 a1 | o2 d2. e4
v10 ${low} ${bA}
| o2 e4 ^8. e16 r8 e4 g+8 ${low} ${bA}
| o2 e4 ^8. e16 r8 e4 e8
| o3 c4 ^8. c16 r8 c4 c8
| o2 b4 ^8. b16 r8 b4 b8
| o2 a4 ^8. a16 r8 a4 a8
| o2 d4 ^8. d16 r8 d4 e8
| o2 f4 ^8. f16 r8 f4 f8
| o2 g4 ^8. g16 r8 g4 b8
| o3 c4 ^8. c16 r8 c4 c8
| o2 e4 ^8. e16 r8 e4 g+8 ${low} ${bA}
| o2 e4 ^8. e16 r8 e4 g+8 ${low} |`,
    },
    k: {
      inst: 'kit', gain: .8, rev: .06, human: [.003, .08], mml: `v10 l16
[| r1]4
[${ka} ${kb}]19 |`,
    },
    s: {
      inst: 'kit', gain: 1.3, rev: .16, late: .012, human: [.004, .1], mml: `v9 l16
[| r1]3 | r2. r8 v6 S16 S16
v9 [[${sa}]3 ${sc}]8 [${sa}]6 |`,
    },
    h: {
      inst: 'kit', gain: 1.3, pan: .22, rev: .1, human: [.006, .18], mml: `l16
[| [v3 a r v2 a r]4]4
[${ha} ${hb} ${ha} ${hc}]9 ${ha} ${hb} |`,
    },
  },
}
