const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['pk', 2800, 1, -3], ['lp', 3300, .7], ['hp', 70, .7]]
const down = s => s.replace(/o(\d)/g, (_, n) => 'o' + (n - 1))
const F9 = '{a>ceg}', E9 = '{gb>de}', A13 = '{gb->c+e}', D9 = '{fa>cg}', G7 = '{fa-b>d}', C9 = '{egb>d}', Eb9 = '{fgb->d}', Ab11 = '{e-g>ce-}', Db11 = '{fa-b>e-}'
const Gm9 = '{b->dfg}', C13 = '{b->deg}', G13 = '{fab>d}', Bm7 = '{a>df}', E7 = '{g+>df}', C7 = '{b->d-eg}'
const Am9 = '{>cegb}', AmG = '{>cega}', D9F = '{>cef+a}', Fm6 = '{>cdfa-}', Em11 = '{>dgab}', A9 = '{>c+fgb}'
const hit = x => `| ${x}4. ${x}8 ^2`, two = (x, y) => `| ${x}4. ${x}8 ${y}2`, lay = (x, y = x) => `| r8 ${x}8 ^4 r8 ${y}8 ^4`, stab = (x, y = x) => `| r8 ${x}8 r8 ${x}8 r8 ${y}8 r8 ${y}8`
const turn = `| ${C9}4. ${C9}8 ${Gm9}4 ${C13}4`
const compA = `${hit(F9)} ${two(E9, A13)} ${lay(D9)} ${two(D9, G7)} ${hit(C9)} ${two(Eb9, Ab11)} ${two(D9, Db11)} ${turn}`
const compA2 = `${hit(F9)} ${two(E9, A13)} ${lay(D9)} ${two(D9, G7)} ${hit(C9)} ${two(Eb9, Ab11)} ${two(D9, G13)} ${two(Bm7, E7)}`
const compB = `${hit(Am9)} ${lay(AmG)} ${hit(D9F)} ${hit(Fm6)} ${lay(Em11)} ${hit(A9)} ${lay(D9)} | ${D9}8 r4 ${G7}8 r2`
const head = `
| r8 o5 c8 e8 g8 ^2
| o5 a8 g8 f+8 e8 ^4 g8 c+8
| o5 d4 r16 e16 f8 ^8 a8 ^4
| o5 g4 ^8 f8 a-12 g12 f12 d4`
const home = `
| r4 o5 g8 b8 >d4 r8 d8
| ^2 o6 c8 <b-8 r8 g8
| ^4 o5 f8 a8 r8 b8 a-8 f8
| o5 e2 r2`
const counter = `
| o4 a2 ^8 o5 e8 d8 c8
| o4 b2 b-8 a8 g8 e8
| o4 f2 a4 g4
| o4 f2 b4 a-4`
const walk = `q7
| o2 f4 g4 a4 f4
| o2 e4 g4 a4 c+4
| o2 d4 f4 g4 a4
| o2 g4 a4 b4 >d4
| o3 c4 <a4 g4 e4
| o2 e-4 g4 a-4 e-4
| o2 d4 a4 a-4 d-4
| o2 c4 e4 g4 c4 q8`
const away = `
| r4 o5 g8 b8 a4 e4
| o6 d4. c8 ^8 e-8 r8 c8
| ^4 o5 a8 f8 r8 b8 a8 f8
| o5 a4 ^8 b8 g+8 e8 f8 d8`
const lift = `
| o5 e4. b8 ^4 a8 g8
| o5 e4 ^8 d8 e8 g8 a8 >c8
| ^4. o5 b8 a4 f+4
| o5 a-2. g8 f8
| r4 o5 b8 a8 b8 >d8 r8 c+8
| ^2 o5 b8 a8 f8 e8
| r8 o5 f8 ^4 e8 g8 r4
| o5 c4. d8 a-8 f8 d8 <b8`
const first = head.split('\n').slice(0, 3).join('\n'), later = head.split('\n').slice(3).join('\n')
const climb = `
| r8 o5 d8 f8 a8 ^2
| r8 o5 g8 b-8 >d8 d-8 <b-8 g8 e8`
const guide = `
| {ea}1
| {dg}2 {c+g}2
| {cf}1
| {cf}2 {<b>f}2
| {<b>e}1
| {dg}2 {cg}2`
const guideA = `${guide}
| {cf}2 {<b>f}2
| {<b>e}2 {fb-}4 {eb-}4`
const guideA2 = `${guide}
| {cf}2 {<b>f}2
| {<a>d}2 {<g+>d}2`
const guideB = `
| {cg}1
| {ea}1
| {cf+}1
| {da-}1
| {dg}1
| {c+g}1
| {cf}1
| r1`
const roots = `
| o2 {f>e}1
| o2 {e>d}2 {a>g}2
| o2 {d>c}1
| o2 {g>f}2 {g>f}2`
const bassA = `
| o2 f4 ^8. f16 r8 >c8 <a8 f8
| o2 e4 ^8. b16 o1 a4 ^8 >c+8
| o2 d4 ^8. d16 r8 a8 >c8 <a8
| o2 g4 ^8. g16 g8 ^8 a-8 b8
| o3 c4 ^8. c16 r8 <g8 e8 d8
| o2 e-4 ^8. b-16 o1 a-4 ^8 >c8
| o2 d4 ^8. d16 d-4. <a-8`
const push = `
| o2 f4 ^8. f16 r8 >c8 <a8 e8
| ^4 ^8. b16 o1 a4 ^8 >c+8
| o2 d4 ^8. d16 r8 a8 >c8 <g8
| ^4 ^8. g16 g8 ^8 a-8 >c8
| ^4 ^8. c16 r8 <g8 e8 d8`
const bassB = `
| o2 a4 ^8. a16 r8 e8 g8 a8
| o2 g4 ^8. g16 r8 d8 e8 g8
| o2 f+4 ^8. f+16 r8 a8 >c8 <a8
| o2 f4 ^8. f16 r8 a-8 >c8 <f8
| o2 e4 ^8. e16 r8 b8 >d8 <b8
| o1 a4 ^8. a16 r8 >c+8 <a8 >c+8
| o2 d4 ^8. d16 r8 a8 >c8 <a8
| o2 g8 r4 g8 r2`
const ka = '| K r r r r r r K r r K r r r r r', kb = '| K r r r r r r r r r K r r r r r', kc = '| K r r K r r r K r r K r r r K r', one = '| K r r r r r r r r r r r r r r r', sa = '| r4 S4 r4 S4', sc = '| r4 S4 r4 S8 S16 S16'
const sg = v => `| r4 S4 r8. v4 S16 v${v} S4`, mark = '| v6 O r v3 H r [v5 H r v3 H r]3'
const ha = '| [v5 H r v3 H r]4', hb = '| v5 H r v3 H r v5 H r v3 H v2 H v5 H r v3 H r v5 H r v3 H r', hc = '| [v5 H r v3 H r]3 v5 H r v4 O r', soft = '| [v3 H r v2 H r]4'

export default {
  title: 'Porch Light',
  bpm: 86,
  swing: .57,
  own: true,
  fade: 12,
  curve: 2,
  tail: .5,
  top: .095,
  tone: 4800,
  rt: 2.3,
  parts: {
    g: {
      inst: 'guitar', opts: { ring: .9, bright: .42 }, gain: 3.2, pan: .2, rev: .32, del: .08, late: .004, eq: guitarEq, mml: `k-2 v10 q8 l8
[| r1]4 ${head} ${home}
v7
| r2 r8 o4 a8 b8 >c8
[| r1]4
| r8 o4 b-8 >d8 f8 g4. r8
[| r1]5
| r8 o4 c8 d8 f8 a-8 >c8 ^4
| r1
| r8 o4 g8 b8 >c+8 ^2
[| r1]6
v8
| r8 o4 g8 b8 >d8 ^2
| r8 o4 b-8 >d8 f8 ^2
k1 v9 ${down(climb)}
v10 ${counter} ${down(home)}
[| r1]2
v8 ${down(later)}
[| r1]4 |`,
    },
    f: {
      inst: 'flute', gain: .42, pan: -.05, rev: .48, del: .1, late: .012, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `k-2 v9 q8 l8
[| r1]12 ${head} ${away}
v10 ${lift}
[| r1]6
k1 v9 ${climb}
v11 ${head} ${home}
v8 ${first}
[| r1]2
v7 | r4 o5 g8 b8 >d4 r8 d8 | ^2 o6 c8 <b-4.
[| r1]2 |`,
    },
    c: {
      inst: 'vibes', gain: .3, pan: .34, rev: .45, eq: [['lp', 4000, .7]], mml: `k-2 v6 q8 l8 o4
[| r1]12 ${guideA2}
v7 ${guideB}
[| r1]8
k1 ${guideA}
[| r1]8 |`,
    },
    p: {
      inst: 'ep', gain: .3, pan: -.16, spread: .25, rev: .3, strum: .012, trem: .14, late: .006, eq: [['lp', 3800, .7]], mml: `k-2 v6 q8 l8 o3
[| r1]4 ${compA}
v7 ${compA2} ${compB}
[| r1]8
k1 v8 ${compA}
[| r1]8 |`,
    },
    r: {
      inst: 'piano', gain: 2.4, pan: .05, rev: .32, del: .06, opts: { pedal: .2 }, eq: [['pk', 1800, .9, -3], ['lp', 3400, .7]], human: [.007, .1], mml: `k-2 v6 q8 l8 o4
${lay(F9)} ${lay(E9, A13)} ${lay(D9)} ${lay(D9, G7)}
[| r1]24
v7 | r4 o4 a4 >c4 e4 | o5 d2 c+4 r4 | r4 o4 f4 a4 >e4 | o5 d1
v2 q6 o3 ${stab(C9)}
v3 ${stab(Eb9, Ab11)}
k1 v4 ${stab(Gm9)}
v5 ${stab(Gm9, C7)}
[| r1]8
v6 q8 o4 ${lay(F9)} ${lay(E9, A13)} ${lay(D9)} ${lay(D9, G7)} ${lay(C9)} ${lay(Eb9, Ab11)} ${lay(D9, Db11)}
| r8 ${C9}8 ^2. |`,
    },
    l: {
      inst: 'piano', gain: .8, pan: -.12, spread: .3, rev: .3, strum: .012, opts: { pedal: .2 }, eq: [['lp', 3400, .7]], human: [.006, .1], mml: `k-2 v7 q8 l8 ${roots}
[| r1]24
v5
| o2 {da>cf}1
| o2 {e>cgb}2 {a>g>c+}2
| o2 {b->fa}1
| o2 {g>fa>d}2 {g>fa-b}2
[| r1]12
k1 v6 ${roots}
| o2 {cb}1
| o2 {e->d}2 {a->g}2
| o2 {d>c}2 {d-b}2
| o2 {cb}1 |`,
    },
    w: {
      inst: 'bass', gain: .47, rev: .04, late: .004, human: [.004, .06], mml: `k-2 v7 q8 l16
| r1 | r1 | o2 d1 | o2 g2 g2
v10 ${bassA}
| o2 c4 ^8. c16 g8 ^8 c8 e8 ${push} ${bassA.split('\n')[6]}
| o2 d4 ^8. d16 g4 ^8 f8
| o1 b4 ^8. b16 >e4 ^8 g+8 ${bassB}
[| r1]4
v8 | o2 c1 | o2 e-2 o1 a-2
k1 v9 | o2 g4 ^8. g16 r8 d8 f8 g8 | o2 c2 r2
v11 ${walk}
v8 | o2 f1 | o2 e2 o1 a2 | o2 d1 | o2 g2 g2 | o2 c1 | o2 e-2 o1 a-2 | o2 d2 d-2 | o2 c1 |`,
    },
    k: {
      inst: 'kit', gain: .8, rev: .06, human: [.003, .08], mml: `v10 l16
[| r1]4
[${ka} ${kb}]3 ${ka}
| r1
[${ka} ${kb}]3 ${ka} ${one}
[${kc} ${ka}]3 ${kc}
| K r r r r r K r r r r r r r r r
[| r1]4
v7 ${one}
v8 | K r r r r r r r K r r r r r r r
v10 ${ka} ${one}
[${ka} ${kb}]2 [${kc} ${kb}]2
v8 [${ka} ${kb}]2
[| r1]4 |`,
    },
    s: {
      inst: 'kit', gain: 1.3, rev: .16, late: .012, human: [.004, .1], mml: `v9 l16
[| r1]3 | r2. r8 v6 S16 S16
v9 [[${sa}]3 ${sc}]2
[${sa} ${sg(9)}]3 ${sa} | r4 S4 r2
[${sa} ${sg(9)}]3 ${sa}
| S r r r r r S r r r r r r r r r
[| r1]8
v10 [${sa} ${sg(10)}]4
v7 [${sa}]4
[| r1]4 |`,
    },
    h: {
      inst: 'kit', gain: 1.3, pan: .22, rev: .1, human: [.006, .18], mml: `l16
[${soft}]4
[${ha} ${hb} ${ha} ${hc}]2
${mark} ${hb} ${ha} ${hc} ${ha} ${hb} ${ha} ${hc}
${mark} ${hb} ${ha} ${hc} ${ha} ${hb} ${ha}
| r1
[| r1]5
${soft} ${ha} | [v5 H r v3 H r]2 r2
${mark} ${hb} ${ha} ${hc} ${ha} ${hb} ${ha} ${hc}
${ha} ${hb} ${ha} ${hc} ${ha} ${hb}
[| r1]2 |`,
    },
    t: {
      inst: 'kit', gain: 1, rev: .12, human: [.004, .08], mml: `l16
[| r1]35 | r2. v9 u u t t
[| r1]16 |`,
    },
  },
}
