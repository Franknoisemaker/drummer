// createFirstLaunchProject (FR1).
import { describe, expect, it } from 'vitest'
import { createFirstLaunchProject } from '../../src/domain/first-launch'
import { emptyPattern } from '../../src/domain/pattern'
import { GROOVES } from '../../src/domain/grooves'
import { SOUND_IDS, SOUNDS } from '../../src/domain/sounds'

describe('createFirstLaunchProject', () => {
  const project = createFirstLaunchProject()

  it('puts the 12 grooves on pads 0–11', () => {
    expect(project.patterns).toHaveLength(16)
    for (let pad = 0; pad < 12; pad++) expect(project.patterns[pad]).toEqual(GROOVES[pad].pattern)
  })

  it('leaves pads 12–15 empty with default knobs', () => {
    for (let pad = 12; pad < 16; pad++) {
      const p = project.patterns[pad]
      expect(p).toEqual(emptyPattern())
      expect(p.length).toBe(16)
      expect(p.accent.some(Boolean)).toBe(false)
      for (const sound of SOUNDS) {
        const t = p.tracks[sound.id]
        expect(t.steps.some(Boolean)).toBe(false)
        expect({ level: t.level, decay: t.decay, ...t.knobs }).toEqual(sound.defaults)
      }
    }
  })

  it('takes Tempo and Swing from groove 0 and sets the other globals', () => {
    expect(project.tempo).toBe(GROOVES[0].tempo)
    expect(project.swing).toBe(GROOVES[0].swing)
    expect(project.accent).toBe(0.5)
    expect(project.focusedSound).toBe('kick')
    expect(project.playingPad).toBe(0)
  })

  it('mutes nothing, keyed by every SoundId', () => {
    expect(Object.keys(project.mute)).toEqual([...SOUND_IDS])
    expect(Object.values(project.mute).every((m) => m === false)).toBe(true)
  })

  it('returns plain JSON-safe data that does not share state with the grooves', () => {
    expect(JSON.parse(JSON.stringify(project))).toEqual(project)
    expect(project.patterns[0]).not.toBe(GROOVES[0].pattern)
    expect(createFirstLaunchProject()).not.toBe(project)
  })
})
