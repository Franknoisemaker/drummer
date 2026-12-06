// Action purity (AD-3).
import { describe, expect, it } from 'vitest'
import { focusSound } from '../../src/domain/actions'
import { createFirstLaunchProject } from '../../src/domain/first-launch'

describe('focusSound', () => {
  it('returns a new project with the sound focused and leaves the input untouched', () => {
    const before = createFirstLaunchProject()
    const snapshot = structuredClone(before)
    const after = focusSound(before, 'snare')
    expect(after).not.toBe(before)
    expect(after.focusedSound).toBe('snare')
    expect(before).toEqual(snapshot)
    expect({ ...after, focusedSound: 'kick' }).toEqual(before)
  })

  it('returns a new object even when the sound is already focused', () => {
    const before = createFirstLaunchProject()
    expect(focusSound(before, 'kick')).not.toBe(before)
  })
})
