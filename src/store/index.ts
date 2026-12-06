// Public surface of the store layer. The UI and main.ts reach domain data (registry, ranges, actions)
// through here, because they may not import `domain` directly (AD-2).
export { createProjectStore } from './project.svelte'
export type { ProjectStore } from './project.svelte'
export {
  ACCENT,
  DECAY_KNOB,
  GROOVES,
  LENGTH,
  LEVEL_KNOB,
  PADS,
  SOUNDS,
  STEPS,
  SWING,
  TEMPO,
  CHOKES,
  createFirstLaunchProject,
  focusSound,
  hasSteps,
} from '../domain'
export type { KnobSpec, Pattern, Project, SoundId, SoundSpec, Track } from '../domain'
