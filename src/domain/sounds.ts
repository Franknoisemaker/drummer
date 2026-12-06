// The sound registry (AD-8): the only definition of the 12 sounds, their row order, color tokens,
// deep knobs (sounds.md), the default of every knob, and the choke relation.
// Everything else takes ids, order and knobs from here.
import type { DeepKnobKey, SoundId } from './types'

/** A knob with its uppercase label and lowercase plain-word end labels. */
export interface KnobSpec<K extends string = string> {
  key: K
  label: string
  low: string
  high: string
}

export interface SoundSpec {
  id: SoundId
  /** Uppercase display name. */
  name: string
  /** Name of the color token in `ui/theme.css` (`--color-<token>`). */
  color: string
  /** 1–3 deep knobs, in panel order. */
  knobs: readonly KnobSpec<DeepKnobKey>[]
  /** Normalized (0–1) defaults for Level, Decay and every deep knob. */
  defaults: { level: number; decay: number } & Partial<Record<DeepKnobKey, number>>
}

const tune: KnobSpec<'tune'> = { key: 'tune', label: 'TUNE', low: 'low', high: 'high' }
const tone: KnobSpec<'tone'> = { key: 'tone', label: 'TONE', low: 'dark', high: 'bright' }
const attack: KnobSpec<'attack'> = { key: 'attack', label: 'ATTACK', low: 'soft', high: 'click' }
const drive: KnobSpec<'drive'> = { key: 'drive', label: 'DRIVE', low: 'clean', high: 'distorted' }
const snappy: KnobSpec<'snappy'> = { key: 'snappy', label: 'SNAPPY', low: 'body', high: 'noise' }
const spread: KnobSpec<'spread'> = { key: 'spread', label: 'SPREAD', low: 'tight', high: 'loose' }

/** The row knobs every sound has. They never appear in the sound panel. */
export const LEVEL_KNOB: KnobSpec<'level'> = { key: 'level', label: 'LVL', low: 'quiet', high: 'loud' }
export const DECAY_KNOB: KnobSpec<'decay'> = { key: 'decay', label: 'DCY', low: 'short', high: 'long' }

/** The 12 sounds in row order. */
export const SOUNDS: readonly SoundSpec[] = [
  {
    id: 'kick',
    name: 'KICK',
    color: 'kick',
    knobs: [tune, attack, drive],
    defaults: { level: 0.85, decay: 0.5, tune: 0.42, attack: 0.55, drive: 0.28 },
  },
  {
    id: 'snare',
    name: 'SNARE',
    color: 'snare',
    knobs: [tune, snappy, tone],
    defaults: { level: 0.75, decay: 0.45, tune: 0.5, snappy: 0.58, tone: 0.6 },
  },
  {
    id: 'clap',
    name: 'CLAP',
    color: 'clap',
    knobs: [spread, tone],
    defaults: { level: 0.78, decay: 0.52, spread: 0.48, tone: 0.65 },
  },
  { id: 'rimshot', name: 'RIMSHOT', color: 'rimshot', knobs: [tune], defaults: { level: 0.65, decay: 0.3, tune: 0.58 } },
  {
    id: 'closed-hat',
    name: 'CLOSED HAT',
    color: 'closed-hat',
    knobs: [tone],
    defaults: { level: 0.72, decay: 0.25, tone: 0.75 },
  },
  { id: 'open-hat', name: 'OPEN HAT', color: 'open-hat', knobs: [tone], defaults: { level: 0.68, decay: 0.68, tone: 0.72 } },
  { id: 'low-tom', name: 'LOW TOM', color: 'low-tom', knobs: [tune], defaults: { level: 0.7, decay: 0.55, tune: 0.38 } },
  { id: 'mid-tom', name: 'MID TOM', color: 'mid-tom', knobs: [tune], defaults: { level: 0.7, decay: 0.5, tune: 0.5 } },
  { id: 'high-tom', name: 'HIGH TOM', color: 'high-tom', knobs: [tune], defaults: { level: 0.7, decay: 0.45, tune: 0.65 } },
  { id: 'crash', name: 'CRASH', color: 'crash', knobs: [tone], defaults: { level: 0.6, decay: 0.85, tone: 0.8 } },
  { id: 'ride', name: 'RIDE', color: 'ride', knobs: [tone], defaults: { level: 0.64, decay: 0.62, tone: 0.74 } },
  {
    id: 'cowbell',
    name: 'COWBELL',
    color: 'cowbell',
    knobs: [tune, tone],
    defaults: { level: 0.6, decay: 0.4, tune: 0.5, tone: 0.62 },
  },
]

/** The 12 ids in row order. */
export const SOUND_IDS: readonly SoundId[] = SOUNDS.map((s) => s.id)

/** Choke relation: hitting the key sound cuts off the value sound. */
export const CHOKES: Readonly<Partial<Record<SoundId, SoundId>>> = { 'closed-hat': 'open-hat' }

/** Looks up a sound by id. */
export function soundById(id: SoundId): SoundSpec {
  const sound = SOUNDS.find((s) => s.id === id)
  if (!sound) throw new Error(`Unknown sound: ${id}`)
  return sound
}
