// The one live project (AD-3). Held as `$state.raw`, replaced on every change, never mutated in place.
// Only `main.ts` creates a store (AD-19).
import type { Action, Project } from '../domain'

export interface ProjectStore {
  /** The current project: a deeply frozen plain object. Reactive when read inside a component. */
  getProject(): Project
  /** Applies a pure named action from `domain/actions` to the current project. */
  dispatch<Args>(action: Action<Args>, args: Args): void
}

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const child of Object.values(value)) deepFreeze(child)
  }
  return value
}

export function createProjectStore(initial: Project): ProjectStore {
  let project = $state.raw(deepFreeze(structuredClone(initial)))
  return {
    getProject: () => project,
    dispatch(action, args) {
      project = deepFreeze(action(project, args))
    },
  }
}
