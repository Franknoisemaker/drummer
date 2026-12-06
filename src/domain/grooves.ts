// The 12 classic grooves (grooves.md), loaded into pads 1–12 on first launch and offered by the groove picker.
// Pads 1–6 are Detroit (120–135 BPM, swung), pads 7–12 Berlin (130–150 BPM, near straight).
// Started from the Stitch prototype's names, BPMs and kick/clap/hat/accent steps (converted to 0-based),
// then completed to match each grooves.md description. Every groove is original; none copies a track.
// The owner approves them by listening once all 12 sounds play (Story 1.4); later tuning is a data edit here.
import { emptyPattern, stepsOn } from './pattern'
import type { DeepKnobKey, Pattern, SoundId } from './types'

export interface Groove {
  name: string
  pattern: Pattern
  /** Whole BPM. */
  tempo: number
  /** Whole percent. */
  swing: number
}

type KnobValues = Partial<Record<'level' | 'decay' | DeepKnobKey, number>>

interface GrooveSource {
  name: string
  tempo: number
  swing: number
  /** 0-based steps per sound. Sounds not listed stay empty. */
  steps: Partial<Record<SoundId, number[]>>
  /** 0-based accented steps. */
  accent: number[]
  /** Knob values that differ from the registry defaults. */
  knobs?: Partial<Record<SoundId, KnobValues>>
}

function build(source: GrooveSource): Groove {
  const pattern = emptyPattern()
  for (const [id, steps] of Object.entries(source.steps) as [SoundId, number[]][]) {
    pattern.tracks[id].steps = stepsOn(steps)
  }
  for (const [id, values] of Object.entries(source.knobs ?? {}) as [SoundId, KnobValues][]) {
    const track = pattern.tracks[id]
    const { level, decay, ...deep } = values
    if (level !== undefined) track.level = level
    if (decay !== undefined) track.decay = decay
    for (const [key, value] of Object.entries(deep) as [DeepKnobKey, number][]) {
      if (!(key in track.knobs)) throw new Error(`${id} has no ${key} knob`)
      track.knobs[key] = value
    }
  }
  pattern.accent = stepsOn(source.accent)
  return { name: source.name, pattern, tempo: source.tempo, swing: source.swing }
}

const ALL_16THS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
const BEATS = [0, 4, 8, 12]
const OFF_BEATS = [2, 6, 10, 14]
const EIGHTHS = [0, 2, 4, 6, 8, 10, 12, 14]

const SOURCES: GrooveSource[] = [
  // ---- Detroit ----
  {
    // Kick on every beat, open hat on the off-beats, clap on 2 and 4.
    name: 'FOUR ON THE FLOOR',
    tempo: 124,
    swing: 56,
    steps: { kick: BEATS, clap: [4, 12], 'open-hat': OFF_BEATS, 'closed-hat': [7, 15] },
    accent: [0, 8],
    knobs: {
      kick: { decay: 0.35, attack: 0.6, drive: 0.15 },
      'open-hat': { decay: 0.4 },
      'closed-hat': { level: 0.5 },
    },
  },
  {
    // Shuffled 16th-note hats with a rimshot pattern.
    name: 'SHUFFLE HATS',
    tempo: 126,
    swing: 62,
    steps: {
      kick: [0, 4, 8, 12, 15],
      snare: [4, 12],
      'closed-hat': ALL_16THS.filter((s) => s !== 14),
      'open-hat': [14],
      rimshot: [3, 7, 10, 13],
    },
    accent: [0, 8],
    knobs: {
      kick: { decay: 0.35, attack: 0.55 },
      'closed-hat': { level: 0.6, decay: 0.2 },
      rimshot: { level: 0.55, tune: 0.62 },
    },
  },
  {
    // Syncopated electro-style kick with cowbell.
    name: 'ELECTRO COWBELL',
    tempo: 128,
    swing: 55,
    steps: {
      kick: [0, 3, 6, 10, 12],
      snare: [4, 12],
      'closed-hat': [2, 4, 8, 10, 14],
      cowbell: [0, 3, 6, 9, 12],
    },
    accent: [0, 6],
    knobs: {
      kick: { decay: 0.3, attack: 0.7, tune: 0.35 },
      snare: { snappy: 0.7, tone: 0.65 },
      cowbell: { level: 0.55, tune: 0.55 },
    },
  },
  {
    // Tribal groove led by the toms.
    name: 'TRIBAL TOMS',
    tempo: 125,
    swing: 58,
    steps: {
      kick: BEATS,
      'closed-hat': OFF_BEATS,
      'low-tom': [2, 9, 11],
      'mid-tom': [5, 13],
      'high-tom': [7, 15],
      rimshot: [6, 14],
    },
    accent: [0, 8],
    knobs: {
      kick: { decay: 0.4, tune: 0.38 },
      'low-tom': { level: 0.8, decay: 0.6 },
      'mid-tom': { level: 0.75 },
      'high-tom': { level: 0.7 },
      rimshot: { level: 0.45 },
    },
  },
  {
    // Sparse, deep groove driven by the ride.
    name: 'DEEP RIDE',
    tempo: 122,
    swing: 54,
    steps: { kick: BEATS, rimshot: [4, 12], 'closed-hat': [6, 14], ride: EIGHTHS },
    accent: [0, 8],
    knobs: {
      kick: { decay: 0.55, tune: 0.3, attack: 0.4 },
      rimshot: { level: 0.5 },
      ride: { level: 0.6, decay: 0.7, tone: 0.65 },
    },
  },
  {
    // Fast 16th-note hats with accented claps.
    name: 'FAST CLAPS',
    tempo: 132,
    swing: 60,
    steps: {
      kick: BEATS,
      clap: [4, 7, 12, 14],
      'closed-hat': ALL_16THS.filter((s) => s !== 6 && s !== 14),
      'open-hat': [6, 14],
    },
    accent: [4, 7, 12, 14],
    knobs: {
      kick: { decay: 0.35, attack: 0.6 },
      clap: { level: 0.82, spread: 0.4, tone: 0.7 },
      'closed-hat': { level: 0.55, decay: 0.15 },
      'open-hat': { decay: 0.35 },
    },
  },
  // ---- Berlin ----
  {
    // Driving straight kick on every beat, closed-hat 16ths, ride.
    name: 'STRAIGHT DRIVE',
    tempo: 134,
    swing: 50,
    steps: { kick: BEATS, snare: [4, 12], 'closed-hat': ALL_16THS, ride: OFF_BEATS },
    accent: [0, 8],
    knobs: {
      kick: { decay: 0.5, drive: 0.4, tune: 0.36 },
      snare: { level: 0.55, tone: 0.45 },
      'closed-hat': { level: 0.55, decay: 0.15, tone: 0.8 },
      ride: { level: 0.55 },
    },
  },
  {
    // Rumble kick (long, distorted decay) with ghost kicks.
    name: 'RUMBLE',
    tempo: 136,
    swing: 50,
    steps: {
      kick: [...BEATS, 2, 7, 10, 15].sort((a, b) => a - b),
      // The open hat on 10 rings until the closed hat on 13 chokes it.
      'closed-hat': [2, 6, 13, 14],
      'open-hat': [10],
    },
    // Accents on the beats leave the off-beat kicks as quieter ghosts.
    accent: BEATS,
    knobs: {
      kick: { level: 0.8, decay: 0.9, drive: 0.8, tune: 0.3, attack: 0.35 },
      'closed-hat': { level: 0.55, tone: 0.7 },
      'open-hat': { level: 0.5, decay: 0.45 },
    },
  },
  {
    // Hypnotic rimshot and tom loop.
    name: 'HYPNOTIC LOOP',
    tempo: 138,
    swing: 51,
    steps: {
      kick: BEATS,
      rimshot: [3, 9, 13],
      'closed-hat': [1, 3, 5, 7, 9, 11, 13, 15],
      'mid-tom': [6, 14],
      'low-tom': [10],
      'high-tom': [11],
    },
    accent: [0, 8],
    knobs: {
      kick: { decay: 0.45, drive: 0.35 },
      rimshot: { level: 0.7, tune: 0.45, decay: 0.25 },
      'mid-tom': { tune: 0.45, decay: 0.35 },
      'low-tom': { decay: 0.4 },
      'high-tom': { decay: 0.3 },
    },
  },
  {
    // Industrial clap stab with crash.
    name: 'INDUSTRIAL STAB',
    tempo: 140,
    swing: 50,
    steps: { kick: [0, 3, 4, 8, 12], clap: [4, 12], crash: [0], 'closed-hat': OFF_BEATS },
    accent: BEATS,
    knobs: {
      kick: { decay: 0.5, drive: 0.6, attack: 0.65 },
      clap: { level: 0.85, decay: 0.6, spread: 0.7, tone: 0.3 },
      crash: { level: 0.5, decay: 0.7, tone: 0.6 },
    },
  },
  {
    // Sparse dub-techno groove.
    name: 'DUB SPACE',
    tempo: 130,
    swing: 52,
    steps: {
      kick: BEATS,
      rimshot: [6, 14],
      'closed-hat': [2, 10],
      'open-hat': [6, 14],
      'low-tom': [11],
    },
    accent: [0, 8],
    knobs: {
      kick: { decay: 0.6, tune: 0.32, attack: 0.3 },
      rimshot: { level: 0.5, tune: 0.4 },
      'closed-hat': { level: 0.5, tone: 0.55 },
      'open-hat': { level: 0.55, decay: 0.75, tone: 0.5 },
      'low-tom': { level: 0.55, decay: 0.7 },
    },
  },
  {
    // Hard groove at 140+ BPM with an open-hat roll.
    name: 'HARD ROLL',
    tempo: 145,
    swing: 50,
    steps: {
      kick: [0, 4, 8, 12, 14, 15],
      snare: [4, 12],
      'closed-hat': [0, 1, 3, 4, 5, 7, 8, 9, 11],
      'open-hat': [2, 6, 10, 12, 13, 14, 15],
    },
    accent: BEATS,
    knobs: {
      kick: { decay: 0.45, drive: 0.55, attack: 0.7 },
      snare: { level: 0.6, snappy: 0.75 },
      'closed-hat': { level: 0.6, decay: 0.15 },
      'open-hat': { level: 0.6, decay: 0.3, tone: 0.8 },
    },
  },
]

/** The 12 grooves in pad order. */
export const GROOVES: readonly Groove[] = SOURCES.map(build)
