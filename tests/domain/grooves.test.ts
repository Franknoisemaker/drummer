// The 12 classic grooves (grooves.md).
import { describe, expect, it } from 'vitest'
import { GROOVES } from '../../src/domain/grooves'
import { SOUND_IDS, SOUNDS } from '../../src/domain/sounds'

const on = (steps: boolean[]) => steps.flatMap((v, i) => (v ? [i] : []))

describe('grooves', () => {
  it('has 12 named entries of { name, pattern, tempo, swing }', () => {
    expect(GROOVES).toHaveLength(12)
    for (const g of GROOVES) {
      expect(Object.keys(g).sort()).toEqual(['name', 'pattern', 'swing', 'tempo'])
      expect(g.name).toBe(g.name.toUpperCase())
      expect(Number.isInteger(g.tempo)).toBe(true)
      expect(Number.isInteger(g.swing)).toBe(true)
    }
    expect(new Set(GROOVES.map((g) => g.name)).size).toBe(12)
  })

  it('keeps Detroit (pads 1–6) at 120–135 BPM with swing 54–62', () => {
    for (const g of GROOVES.slice(0, 6)) {
      expect(g.tempo).toBeGreaterThanOrEqual(120)
      expect(g.tempo).toBeLessThanOrEqual(135)
      expect(g.swing).toBeGreaterThanOrEqual(54)
      expect(g.swing).toBeLessThanOrEqual(62)
    }
  })

  it('keeps Berlin (pads 7–12) at 130–150 BPM, near straight (swing 50–53)', () => {
    for (const g of GROOVES.slice(6)) {
      expect(g.tempo).toBeGreaterThanOrEqual(130)
      expect(g.tempo).toBeLessThanOrEqual(150)
      expect(g.swing).toBeGreaterThanOrEqual(50)
      expect(g.swing).toBeLessThanOrEqual(53)
    }
  })

  it('plays pad 12 at 140 BPM or more', () => {
    expect(GROOVES[11].tempo).toBeGreaterThanOrEqual(140)
  })

  it('stores full 16-step rows for every sound plus the accent lane, length 16', () => {
    for (const g of GROOVES) {
      expect(Object.keys(g.pattern.tracks)).toEqual([...SOUND_IDS])
      for (const track of Object.values(g.pattern.tracks)) {
        expect(track.steps).toHaveLength(16)
        expect(track.steps.every((s) => typeof s === 'boolean')).toBe(true)
      }
      expect(g.pattern.accent).toHaveLength(16)
      expect(g.pattern.length).toBe(16)
    }
  })

  it('has at least one step in each groove', () => {
    for (const g of GROOVES) {
      expect(Object.values(g.pattern.tracks).some((t) => t.steps.some(Boolean))).toBe(true)
    }
  })

  it('has every knob value in 0–1 and exactly the deep knobs of each sound', () => {
    for (const g of GROOVES) {
      for (const sound of SOUNDS) {
        const track = g.pattern.tracks[sound.id]
        expect(Object.keys(track.knobs).sort()).toEqual(sound.knobs.map((k) => k.key).sort())
        for (const v of [track.level, track.decay, ...Object.values(track.knobs)]) {
          expect(v).toBeGreaterThanOrEqual(0)
          expect(v).toBeLessThanOrEqual(1)
        }
      }
    }
  })

  it('never puts the closed hat and the open hat it chokes on the same step', () => {
    for (const g of GROOVES) {
      const closed = g.pattern.tracks['closed-hat'].steps
      const open = g.pattern.tracks['open-hat'].steps
      expect(on(closed).filter((s) => open[s]), g.name).toEqual([])
    }
  })

  it('converts the Stitch 1-based steps to 0-based (pad 1: kick on every beat, clap on 2 and 4)', () => {
    const p = GROOVES[0].pattern
    expect(on(p.tracks.kick.steps)).toEqual([0, 4, 8, 12])
    expect(on(p.tracks.clap.steps)).toEqual([4, 12])
    expect(on(p.accent)).toEqual([0, 8])
  })

  it('follows grooves.md where it differs from Stitch', () => {
    // Pad 1: open hat on the off-beats.
    expect(on(GROOVES[0].pattern.tracks['open-hat'].steps)).toEqual([2, 6, 10, 14])
    // Pad 2: a rimshot pattern.
    expect(on(GROOVES[1].pattern.tracks.rimshot.steps).length).toBeGreaterThan(0)
    // Pad 8 RUMBLE: long, distorted kick decay plus ghost kicks (off the beat, not accented).
    const rumble = GROOVES[7]
    expect(rumble.name).toBe('RUMBLE')
    expect(rumble.pattern.tracks.kick.decay).toBeGreaterThanOrEqual(0.8)
    expect(rumble.pattern.tracks.kick.knobs.drive).toBeGreaterThanOrEqual(0.7)
    const ghosts = on(rumble.pattern.tracks.kick.steps).filter((s) => s % 4 !== 0)
    expect(ghosts.length).toBeGreaterThan(0)
    for (const s of ghosts) expect(rumble.pattern.accent[s]).toBe(false)
    // Pad 12: an open-hat roll.
    expect(on(GROOVES[11].pattern.tracks['open-hat'].steps).length).toBeGreaterThanOrEqual(4)
  })
})
