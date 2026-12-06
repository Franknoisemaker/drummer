// The project a user sees on first launch (FR1).
import { GROOVES } from './grooves'
import { ACCENT, PADS } from './globals'
import { emptyPattern } from './pattern'
import { SOUNDS } from './sounds'
import type { Project, SoundId } from './types'

/** Grooves on pads 0–11, pads 12–15 empty, Tempo and Swing from groove 0, nothing muted, Kick focused. */
export function createFirstLaunchProject(): Project {
  const patterns = Array.from({ length: PADS }, (_, pad) =>
    pad < GROOVES.length ? structuredClone(GROOVES[pad].pattern) : emptyPattern(),
  )
  const mute = Object.fromEntries(SOUNDS.map((s) => [s.id, false])) as Record<SoundId, boolean>
  return {
    patterns,
    tempo: GROOVES[0].tempo,
    swing: GROOVES[0].swing,
    accent: ACCENT.default,
    mute,
    focusedSound: 'kick',
    playingPad: 0,
  }
}
