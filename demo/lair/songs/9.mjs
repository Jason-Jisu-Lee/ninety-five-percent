const CH = { F: '{a>ceg}', G: '{fab>e}', E: '{gb>de}', A: '{g>ce}', Am: '{a>ce}', E7: '{g+>de}', D: '{fa>c}', C: '{egb>d}', C6: '{ega>d}', C9: '{eb->d}' }
function comp(list) {
  const bars = list.filter(x => CH[x])
  let at = -1, out = ''
  for (const x of list) {
    if (!CH[x]) {
      out += x + ' '
      continue
    }
    const next = bars[++at + 1]
    out += `| ${at ? '^4.' : CH[x] + '4.'} r16 ${CH[x]}16 ^4 ${next ? 'r8 ' + CH[next] + '8' : 'r4'}\n`
  }
  return out
}
const one = `
| r o5 e g a ^4 g e
| o5 d4. e ^4 r4
| r o5 d e g ^4 e d
| o5 c4. <a ^2`
const two = `
| r o5 a >c d ^4 c <a
| o5 g4. a ^4 r4
| r o5 g+ b >d ^4 <b g+
| o6 c4. <b a2`
const bF = '| o2 f4 ^8. f16 r8 f4 g8', bG = '| o2 g4 ^8. g16 r8 g4 f8', bE = '| o2 e4 ^8. e16 r8 e4 g8', bA = '| o2 a4 ^8. a16 r8 a4 g8', bE7 = '| o2 e4 ^8. e16 r8 e4 e8'
const road = `${bF} ${bG} ${bE} ${bA}`, turn = `${bF} ${bG} ${bE7} ${bA}`
const ka = '| K r r r r r r r r K K r r r r r', kb = '| K r r K r r r K r r K r r r r r', sa = '| r4 S4 r4 S4', sc = '| r4 S4 r4 S8 r16 S16'
const ha = '| [v5 H r v3 H r]4', hb = '| v5 H r v3 H r v5 H r v3 H v2 H v5 H r v3 H r v5 H r v3 H r', hc = '| [v5 H r v3 H r]3 v5 H r v4 O r'

export default {
  title: 'Royal Road, late',
  bpm: 88,
  swing: .57,
  own: true,
  fade: 12,
  curve: 2,
  tail: .5,
  top: .095,
  tone: 4800,
  rt: 2.2,
  parts: {
    f: {
      inst: 'flute', gain: .46, pan: .06, rev: .46, del: .1, late: .012, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `k-3 v9 q8 l8
[| r1]4 ${one} ${two}
[| r1]4
| o5 f2 e4 d4
| o5 e2. r4
| r4 o5 e4 g4 b4
| o5 a2 ^8 g e4
| o5 f2 e4 d4
| o5 e4. d <b2
| o5 c1
| r2 o5 c4 d4
v10 ${one}
| r o5 a >c d ^4 c <a
| o5 g4. a b2
| r o5 g+ b >d ^4 <b g+
| o6 c4. <b a2
v9 ${one}
| r o5 a >c d ^4 c <a
| o5 g4. a ^4 r4 |`,
    },
    p: {
      inst: 'ep', gain: .3, pan: -.14, spread: .25, rev: .28, strum: .01, trem: .14, late: .006, eq: [['lp', 3800, .7]], mml: `k-3 q8 l16 o3
${comp(['v6', 'F', 'G', 'E', 'A', 'v7', 'F', 'G', 'E', 'A', 'F', 'G', 'E7', 'Am', 'F', 'G', 'E', 'A', 'D', 'G', 'C', 'A', 'D', 'G', 'C6', 'C9', 'v8', 'F', 'G', 'E', 'A', 'F', 'G', 'E7', 'Am', 'v7', 'F', 'G', 'E', 'A', 'F', 'G'])} |`,
    },
    c: {
      inst: 'vibes', gain: .5, pan: .34, rev: .42, eq: [['lp', 4000, .7]], mml: `k-3 v6 q8 l8
[| r1]2
| r4 o5 e4 d4 <b4
| o5 c2. r4
[| r1]8
v10
| r4 o5 c e g4. e
| o5 d2 r <b >d e
| ^4 d <b >d4 <b4
| o4 a2. r4
v6
| o4 a1
| o4 b2. r4
| o4 g2 b2
| o5 c2 <a2
| o4 a1
| o4 b2 g2
| o4 a2 g2
| o4 b-2. r4
[| r1]4
| o5 c2 <a2
| o4 b2 >d2
| o4 b2 g+2
| o4 a1
[| r1]6 |`,
    },
    w: {
      inst: 'bass', gain: .45, rev: .04, late: .004, human: [.004, .06], mml: `k-3 v8 q8 l16
| o2 f1 | o2 g1 | o2 e1 | o2 a2. g4
v10 ${road} ${turn} ${road}
| o2 d4 ^8. d16 r8 d4 f8
| o2 g4 ^8. g16 r8 g4 b8
| o3 c4 ^8. c16 r8 c4 c8
| o2 a4 ^8. a16 r8 a4 a8
| o2 d4 ^8. d16 r8 d4 f8
| o2 g4 ^8. g16 r8 g4 b8
| o3 c4 ^8. c16 r8 c4 c8
| o3 c4 ^8. c16 r8 c4 e8
| o2 f1 | o2 g1 ${bE} ${bA} ${turn} ${road} ${bF} ${bG} |`,
    },
    k: {
      inst: 'kit', gain: .8, rev: .06, human: [.003, .08], mml: `v10 l16
[| r1]4
[${ka} ${kb}]10
[| r1]2
[${ka} ${kb}]6 |`,
    },
    s: {
      inst: 'kit', gain: 1.3, rev: .16, late: .012, human: [.004, .1], mml: `v9 l16
[| r1]3 | r2. r8 v6 S16 S16
v9 [[${sa}]3 ${sc}]5
[| r1]2 [${sa}]5 ${sc} [${sa}]6 |`,
    },
    h: {
      inst: 'kit', gain: 1.3, pan: .22, rev: .1, human: [.006, .18], mml: `l16
[| r1]4
[${ha} ${hb} ${ha} ${hc}]5
[| r1]2 ${ha} ${hb} ${ha} ${hc} ${ha} ${hb}
${ha} ${hb} ${ha} ${hc} ${ha} ${hb} |`,
    },
  },
}
