const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['pk', 2800, 1, -3], ['lp', 3300, .7], ['hp', 70, .7]]
const Am9 = '{>cega}', F7 = '{>ceab}', Dm = '{fa>cg}', Es = '{>deab}', E9 = '{>dfg+b}', Fs = '{>cea}', Ea = '{g+>df>c}', C9 = '{eg>cd}', C7 = '{b->d-eg}', G13 = '{fab>d}'
const F9 = '{a>cdg}', G69 = '{b>dea}', Em7 = '{gb>de}', Am7 = '{a>ceg}', FE = '{fa>c}', DmE = '{dfa>c}'
const hit = x => `| ${x}4. ${x}8 ^2`, two = (x, y) => `| ${x}4. ${x}8 ${y}2`, lay = (x, y = x) => `| r8 ${x}8 ^4 r8 ${y}8 ^4`, stab = x => `| [r8 ${x}8]4`
const hook = x => `| ${x}8 r16 ${x}16 ^8 ${x}8 r8 ${x}8 ^4`, hook2 = (x, y) => `| ${x}8 r16 ${x}16 ^8 ${x}8 ${y}4 ^8 ${y}8`
const chords = `${hook(F9)} ${hook(G69)} ${hook(Em7)} ${hook(Am9)} ${hook(F9)} ${hook(G13)} ${hook2(Es, E9)}`
const riff = '| o4 e16 a16 b16 >e16 ^8 d16 <b16 a8 e16 g16 ^8 a8', riffE = '| o4 e16 a16 b16 >e16 ^8 d16 <b16 g+8 e16 f16 ^8 g+8'
const ring =`${riff} ${riff} ${riff} ${riffE}`, cut = '| o4 e16 a16 b16 >e16 ^8 d16 <b16 r2'
const again = `
| r4 o5 e16 d16 e16 g16 a4. g8
| o5 e4 ^8 d8 c8 <b8 ^4
| r8 o4 a8 >c8 d8 e4 ^8. f16
| o5 e4 ^8 d8 f4. r8`
const reply = `
| r1
| o6 e4 ^16 d16 e16 g16 ^8 r8 r4
| r1
| r1
| r1
| r1
| r1
| o6 e4 ^16 d16 e16 g16 ^4. r8`
const theme = `
| o5 e4 ^16 d16 e16 g16 a4 ^8. g16
| o5 e4 ^8 d8 c8 <b8 ^4
| r8 o4 a8 >c8 d8 e4 ^8. f16
| o5 e4 ^8 d8 <b4 g+4`
const answer = `
| o5 e4 ^16 d16 e16 g16 a4 ^8. b16
| o6 c4. <b8 g4 e4
| o5 a4 ^8. f+16 e8 c8 ^4
| o4 b4 ^8 a8 g+4. r8`
const onward = `
| o5 e4 ^16 d16 e16 g16 a4 ^8. b16
| o6 c4 ^8 d8 e4. d8
| o6 c4. <a8 f4 b4
| o6 c4 ^8 <b8 b-8 a8 g8 e8`
const chorus = `
| o5 a4. g8 a8 >c8 ^4
| o5 b2 ^8 a8 g8 e8
| ^4 o5 g8 f+8 g8 b8 ^4
| o6 c4. <b8 a4 e4
| o5 a4. g8 a8 >c8 e8 d8
| o6 d2 <b8 a8 ^4
| o6 e4. d8 <b4 g+4
| o5 a2. r4`
const final = chorus.replace('| o6 d2 <b8 a8 ^4', '| o6 g2 e8 d8 ^4')
const arpA = `
| o3 a8 >e8 a8 r8 >c8 e4 r8
| o3 f8 >c8 e8 r8 a8 >e4 r8
| o3 d8 a8 >c8 r8 g8 a4 r8
| o3 e8 b8 >d8 a8 g+8 d8 <b4
| o3 a8 >e8 a8 r8 >c8 e4 r8
| o3 g8 >c8 e8 r8 g8 >c4 r8
| o3 d a >c g o3 g >d f b
| o3 c g >d e o3 c g b- >d-`
const arpB = `
| o3 f8 >c8 g8 r8 a8 >c4 r8
| o3 g8 >d8 a8 r8 b8 >e4 r8
| o3 e8 b8 >d8 r8 g8 b4 r8
| o3 a8 >e8 a8 r8 >c8 e4 r8
| o3 f8 >c8 g8 r8 a8 >c4 r8
| o3 g8 >d8 f8 r8 b8 >e4 r8
| o3 e8 b8 >d8 a8 g+8 d8 <b4
| o3 a8 >e8 a8 r8 >c8 e4 r8`
const lowA = `
| o2 a4 ^8. a16 r8 e8 g8 a8
| o2 f4 ^8. f16 r8 >c8 e8 <f8
| o2 d4 ^8. d16 r8 a8 >c8 <d8
| o2 e4 ^8. e16 e8 ^8 g+8 b8
| o2 a4 ^8. a16 r8 e8 g8 a8
| o2 g4 ^8. g16 r8 d8 e8 g8`
const lowB = `
| o2 f4 ^8. f16 r8 >c8 <a8 f8
| o2 g4 ^8. g16 r8 >d8 <b8 g8
| o2 e4 ^8. e16 r8 b8 g8 e8
| o2 a4 ^8. a16 r8 e8 g8 a8
| o2 f4 ^8. f16 r8 >c8 <a8 f8
| o2 g4 ^8. g16 r8 >d8 <b8 g8
| o2 e4 ^8. e16 e8 ^8 g+8 b8
| o2 a4 ^8. a16 r8 e8 g8 a8`
const drive = `
| o2 f4 ^8. f16 r8 >c8 <a8 g8
| ^4 ^8. g16 r8 >d8 <b8 e8
| ^4 ^8. e16 r8 b8 g8 a8
| ^4 ^8. a16 r8 e8 g8 a8
| o2 f4 ^8. f16 r8 >c8 <a8 g8
| ^4 ^8. g16 r8 >d8 <b8 g8 ${lowB.split('\n').slice(7).join('\n')}`
const mark = '| v6 O r v3 H r [v5 H r v3 H r]3'
const ka ='| K r r r r r r K r r K r r r r r', kb = '| K r r r r r r r r r K r r r r r', kc = '| K r r K r r r K r r K r r r K r', one = '| K r r r r r r r r r r r r r r r', sa = '| r4 S4 r4 S4', sc = '| r4 S4 r4 S8 S16 S16'
const ha = '| [v5 H r v3 H r]4', hb = '| v5 H r v3 H r v5 H r v3 H v2 H v5 H r v3 H r v5 H r v3 H r', hc = '| [v5 H r v3 H r]3 v5 H r v4 O r', soft = '| [v3 H r v2 H r]4', shake = '| [v3 a r v2 a r]4'

export default {
  title: 'Searching Along the Horizon',
  bpm: 90,
  swing: .56,
  own: true,
  fade: 12,
  curve: 2,
  tail: .5,
  top: .095,
  tone: 4800,
  rt: 2.4,
  parts: {
    o: {
      inst: 'koto', gain: 2, pan: .14, rev: .34, del: .1, eq: [['pk', 1800, .9, -3], ['pk', 2800, 1, -4], ['lp', 3000, .7], ['hp', 90, .7]], human: [.006, .1], mml: `k-3 v8 q8 l8 ${ring}
[| r1]24
v7 ${ring}
[| r1]3 v8 ${cut}
v7 [${riff}]6 ${riffE} ${riff}
v8 ${ring} ${riff} ${riff} |`,
    },
    f: {
      inst: 'shaku', gain: .4, pan: -.05, rev: .5, del: .1, late: .014, eq: [['lp', 3400, .7]], human: [.01, .06], mml: `k-3 v9 q8 l8
[| r1]4 ${theme} ${answer}
v10 ${again} ${onward}
[| r1]8
v7
| r2 o5 e4. d16 e16
| o5 b2 ^8 a8 g8 e8
| o5 d2 ^8 c8 d8 f8
| o5 e2. r4
| r1
| o5 e4 ^16 d16 e16 g16 a2
v9 | o5 a4 ^16 g16 a16 >c16 d2
v10 | o5 b2 g+4 b4
v9 ${reply}
v8 ${theme.split('\n').slice(0, 3).join('\n')}
v7 ${theme.split('\n').slice(3).join('\n')}
[| r1]2 |`,
    },
    l2: {
      inst: 'flute', gain: .42, pan: .08, rev: .48, del: .1, late: .012, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `k-3 v10 q8 l8
[| r1]20 ${chorus}
[| r1]8
v11 ${final}
[| r1]6 |`,
    },
    g: {
      inst: 'guitar', opts: { ring: .9, bright: .4 }, gain: 1.7, pan: .22, rev: .3, del: .06, late: .004, eq: guitarEq, human: [.007, .1], mml: `k-3 q8 l8
[| r1]12
v6 ${arpA}
v7 ${arpB}
[| r1]22 |`,
    },
    p: {
      inst: 'ep', gain: .3, pan: -.16, spread: .25, rev: .3, strum: .012, trem: .14, late: .006, eq: [['lp', 3800, .7]], mml: `k-3 v6 q8 l8 o3
${lay(Am9)} ${lay(F7)} ${lay(Dm)} ${lay(Es, E9)}
${hit(Am9)} ${lay(F7)} ${hit(Dm)} ${two(Es, E9)} ${hit(Am9)} ${lay(Am9)} ${hit(Fs)} ${two(F7, Ea)}
v7 ${hook(Am9)} ${hook(F7)} ${hook(Dm)} ${hook2(Es, E9)} ${hook(Am9)} ${hook(Am9)} ${hook2(Dm, G13)} ${hook2(C9, C7)}
${hit(F9)} ${hit(G69)} ${hit(Em7)} ${hit(Am9)} ${hit(F9)} ${hit(G13)} ${two(Es, E9)} ${hit(Am9)}
[| r1]8
v8 ${chords} ${hit(Am9)}
v6 ${lay(Am9)} ${lay(F7)} ${lay(Dm)} ${lay(Es, E9)} ${lay(Am9)}
| r8 ${F7}8 ^2. |`,
    },
    r: {
      inst: 'piano', gain: 2.2, pan: .05, rev: .32, del: .06, opts: { pedal: .1 }, eq: [['pk', 1800, .9, -3], ['lp', 3400, .7]], human: [.007, .1], mml: `k-3 q6 l8 o3
[| r1]32
v2 ${stab(Am7)}
v3 ${stab(FE)}
v4 ${stab(DmE)}
v5 | r8 ${E9}8 r8 ${E9}8 r2
[| r1]14 |`,
    },
    l: {
      inst: 'piano', gain: .8, pan: -.12, spread: .3, rev: .32, strum: .015, opts: { pedal: .3 }, eq: [['lp', 3400, .7]], human: [.006, .1], mml: `k-3 v5 q8 l8
[| r1]28
| o2 {a>eg>c}1
| o2 {f>ceb}1
| o2 {d>afg}1
| o2 {e>da}2 {e>dg+}2
[| r1]18 |`,
    },
    w: {
      inst: 'bass', gain: .47, rev: .04, late: .004, human: [.004, .06], mml: `k-3 v7 q8 l16
| r1 | r1 | o2 d1 | o2 e2 e2
v10 ${lowA}
| o2 f+4 ^8. f+16 r8 a8 >c8 <f+8
| o2 f4 ^8. f16 e4 ^8 g+8 ${lowA}
| o2 d4 ^8. a16 g4 ^8 f8
| o2 c4 ^8. g16 c4 ^8 e8 ${lowB}
[| r1]4
v8 | o2 e2 e2
v9 | o2 e4 e4 e4 e4
v10 | o2 [e8]8
v11 | o2 [e8]4 r2 ${drive}
v8 | o2 a1 | o2 f1 | o2 d1 | o2 e2 e2 | o2 a1 | o2 f1 |`,
    },
    k: {
      inst: 'kit', gain: .8, rev: .06, human: [.003, .08], mml: `v10 l16
[| r1]4
[${ka} ${kb}]8
[${ka} ${kb}]2 [${kc} ${kb}]2
[| r1]4
v7 ${one}
v8 ${kb}
v9 ${ka}
v10 ${one}
[${kc} ${kb}]4
v8 [${ka} ${kb}]2
[| r1]2 |`,
    },
    s: {
      inst: 'kit', gain: 1.3, rev: .16, late: .012, human: [.004, .1], mml: `v9 l16
[| r1]3 | r2. r8 v6 S16 S16
v9 [[${sa}]3 ${sc}]6
[| r1]6
v7 ${sa}
v8 | r4 S4 r2
v10 [[${sa}]3 ${sc}]2
v7 [${sa}]4
[| r1]2 |`,
    },
    h: {
      inst: 'kit', gain: 1.3, pan: .22, rev: .1, human: [.006, .18], mml: `l16
[${shake}]4
[${ha} ${hb} ${ha} ${hc}]2
${mark} ${hb} ${ha} ${hc} ${ha} ${hb} ${ha} ${hc}
${mark} ${hc} ${ha} ${hc} [${hc}]4
[| r1]5
${soft} ${ha} | [v5 H r v3 H r]2 r2
${mark} ${hc} [${ha} ${hc}]3
${ha} ${hb} ${ha} ${hc}
${soft} ${soft} |`,
    },
    t: {
      inst: 'kit', gain: 1, rev: .12, human: [.004, .08], mml: `l16
[| r1]35 | r2. v9 u u t t
[| r1]14 |`,
    },
  },
}
