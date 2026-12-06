import type { Action, SoundId } from '../types'

/** Focuses a sound: its row is tinted and the sound panel shows its deep knobs. */
export const focusSound: Action<SoundId> = (project, sound) => ({ ...project, focusedSound: sound })
