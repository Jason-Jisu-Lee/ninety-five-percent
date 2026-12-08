import changed from '../../assets/audio/cues/molt.ogg'
import bought from '../../assets/audio/effects/buy.wav'
import cork from '../../assets/audio/effects/cork.wav'
import cry from '../../assets/audio/effects/cry.wav'
import fall from '../../assets/audio/effects/fall.wav'
import flight from '../../assets/audio/effects/flight.wav'
import hover from '../../assets/audio/effects/hover.wav'
import sparkle from '../../assets/audio/effects/mist.wav'
import quest from '../../assets/audio/effects/quest.wav'
import tap from '../../assets/audio/effects/tap.wav'
import thump from '../../assets/audio/effects/thump.wav'
import tired from '../../assets/audio/effects/tired.wav'
import { save } from '../../core/save/save'

const LOUD = .6, FILES = { buy: new Audio(bought), cork: new Audio(cork), cry: new Audio(cry), fall: new Audio(fall), thump: new Audio(thump), tired: new Audio(tired), quest: new Audio(quest), flight: new Audio(flight), hover: new Audio(hover), tap: new Audio(tap), mist: new Audio(sparkle), molt: new Audio(changed) }, MANY = ['hover', 'tap', 'buy']

export function sound(name: keyof typeof FILES) {
  if (save.mute || !save.fx) return
  const el = MANY.includes(name) ? FILES[name].cloneNode() as HTMLAudioElement : FILES[name]
  el.volume = Math.min(1, (save.fx / 5) ** 2 * LOUD)
  el.currentTime = 0
  el.play().catch(() => {})
}
