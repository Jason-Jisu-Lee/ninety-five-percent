import { crunch } from './crunch.mjs'
import { cry } from './cry.mjs'
import { fall } from './fall.mjs'
import { mist } from './mist.mjs'
import { blip, cork, knock } from './taps.mjs'
import { wings } from './wings.mjs'

export default {
  tired: { n: 'v6 k', tone: 700, peak: .08 },
  quest: { a: '@1 v9 x10 l32 o5 c e g >c8', ring: .25, peak: .135 },
  flight: { wave: wings, peak: .277 },
  hover: { wave: blip, peak: .07 },
  tap: { wave: knock, peak: .12 },
  cork: { wave: cork, peak: .12 },
  mist: { wave: mist, peak: .1 },
  cry: { wave: cry, peak: .08 },
  fall: { wave: fall, peak: .16 },
  crunch: { wave: crunch, peak: .145 },
  buy: { a: '@2 v9 x0 l32 o4 g x1 >g8', ring: .15, peak: .09206 },
}
