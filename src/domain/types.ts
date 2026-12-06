// The project data model (AD-6, AD-8). Plain JSON-safe data: no classes, no Maps, no Sets.
// Pads, steps and bars are 0-based here and only formatted for display in the UI.

/** The 12 sounds, kebab-case. Row order and everything else about a sound lives in `sounds.ts`. */
export type SoundId =
  | 'kick'
  | 'snare'
  | 'clap'
  | 'rimshot'
  | 'closed-hat'
  | 'open-hat'
  | 'low-tom'
  | 'mid-tom'
  | 'high-tom'
  | 'crash'
  | 'ride'
  | 'cowbell'

/** Keys of the deep knobs shown in the sound panel. */
export type DeepKnobKey = 'tune' | 'attack' | 'drive' | 'snappy' | 'tone' | 'spread'

/** One sound's lane in one pad: its 16 steps plus its knob values (all knobs 0–1, AD-9). */
export interface Track {
  /** Exactly 16 entries; `true` means the step is on. */
  steps: boolean[]
  level: number
  decay: number
  /** Only the deep knobs this sound has (see `sounds.ts`), each 0–1. */
  knobs: Partial<Record<DeepKnobKey, number>>
}

/** One pad: per-sound tracks, the accent lane and the pattern length. */
export interface Pattern {
  tracks: Record<SoundId, Track>
  /** Exactly 16 entries; `true` means the step is accented for every sound. */
  accent: boolean[]
  /** Whole steps, 1–16. */
  length: number
}

/** The one live project (AD-3, AD-6). */
export interface Project {
  /** Exactly 16 pads. */
  patterns: Pattern[]
  /** Whole BPM, 60–200. */
  tempo: number
  /** Whole percent, 50–75. */
  swing: number
  /** Global accent amount, 0–1. */
  accent: number
  /** Project-wide mute per sound. */
  mute: Record<SoundId, boolean>
  focusedSound: SoundId
  /** 0-based index into `patterns`. */
  playingPad: number
}

/** A named pure action (AD-3): returns a new project and never touches its input. */
export type Action<Args> = (project: Project, args: Args) => Project
