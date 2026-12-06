// Project-wide control ranges and labels (sounds.md "Global ranges"). Values the UI and engine share.

/** A labelled control with plain-word end labels (lowercase, UX-DR16). */
export interface ControlSpec {
  label: string
  low: string
  high: string
}

export const TEMPO = { label: 'TEMPO', low: 'slow', high: 'fast', min: 60, max: 200, default: 128 } as const
export const SWING = { label: 'SWING', low: 'straight', high: 'shuffle', min: 50, max: 75, default: 50 } as const
export const ACCENT = { label: 'ACCENT', low: 'subtle', high: 'hard', min: 0, max: 1, default: 0.5 } as const
export const LENGTH = { label: 'LENGTH', min: 1, max: 16, default: 16 } as const

/** Steps per bar and per pad lane (AD-17). */
export const STEPS = 16
/** Number of pattern pads. */
export const PADS = 16
