// Building blocks for pads: empty pads and tracks at the registry defaults.
import { LENGTH, STEPS } from './globals'
import { SOUNDS } from './sounds'
import type { Pattern, SoundId, Track } from './types'

/** 16 steps, all off. */
export function emptySteps(): boolean[] {
  return Array.from({ length: STEPS }, () => false)
}

/** 16 steps with the given 0-based indexes on. */
export function stepsOn(indexes: readonly number[]): boolean[] {
  const steps = emptySteps()
  for (const i of indexes) {
    if (!Number.isInteger(i) || i < 0 || i >= STEPS) throw new Error(`Step out of range: ${i}`)
    steps[i] = true
  }
  return steps
}

/** An empty pad: no steps, no accents, full length, every knob at its registry default. */
export function emptyPattern(): Pattern {
  const tracks = {} as Record<SoundId, Track>
  for (const sound of SOUNDS) {
    const { level, decay, ...knobs } = sound.defaults
    tracks[sound.id] = { steps: emptySteps(), level, decay, knobs: { ...knobs } }
  }
  return { tracks, accent: emptySteps(), length: LENGTH.default }
}

/** True when any sound has at least one step on. */
export function hasSteps(pattern: Pattern): boolean {
  return Object.values(pattern.tracks).some((t) => t.steps.some(Boolean))
}
