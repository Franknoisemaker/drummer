// The project store (AD-3): $state.raw, dispatch of pure actions, frozen getProject().
import { describe, expect, it } from 'vitest'
import { focusSound } from '../../src/domain/actions'
import { createFirstLaunchProject } from '../../src/domain/first-launch'
import { createProjectStore } from '../../src/store/project.svelte'

function isDeepFrozen(value: unknown): boolean {
  if (value === null || typeof value !== 'object') return true
  return Object.isFrozen(value) && Object.values(value).every(isDeepFrozen)
}

describe('project store', () => {
  it('returns the initial project as a deeply frozen plain object', () => {
    const initial = createFirstLaunchProject()
    const store = createProjectStore(initial)
    const project = store.getProject()
    expect(project).toEqual(initial)
    expect(isDeepFrozen(project)).toBe(true)
    expect(() => {
      ;(project.patterns[0].tracks.kick.steps as boolean[])[1] = true
    }).toThrow()
    // The caller's object is not frozen or shared.
    expect(Object.isFrozen(initial)).toBe(false)
  })

  it('replaces the project on dispatch and keeps it frozen', () => {
    const store = createProjectStore(createFirstLaunchProject())
    const before = store.getProject()
    store.dispatch(focusSound, 'clap')
    const after = store.getProject()
    expect(after).not.toBe(before)
    expect(after.focusedSound).toBe('clap')
    expect(before.focusedSound).toBe('kick')
    expect(isDeepFrozen(after)).toBe(true)
  })
})
