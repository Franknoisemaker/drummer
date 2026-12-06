// Registry integrity (AD-8): ids, order, knobs, defaults, colors and the choke relation.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CHOKES, DECAY_KNOB, LEVEL_KNOB, SOUND_IDS, SOUNDS } from '../../src/domain/sounds'

const theme = readFileSync(new URL('../../src/ui/theme.css', import.meta.url), 'utf8')

const ROW_ORDER = [
  'kick',
  'snare',
  'clap',
  'rimshot',
  'closed-hat',
  'open-hat',
  'low-tom',
  'mid-tom',
  'high-tom',
  'crash',
  'ride',
  'cowbell',
]

// sounds.md: deep knobs and their end labels.
const DEEP_KNOBS: Record<string, [string, string, string][]> = {
  kick: [['TUNE', 'low', 'high'], ['ATTACK', 'soft', 'click'], ['DRIVE', 'clean', 'distorted']],
  snare: [['TUNE', 'low', 'high'], ['SNAPPY', 'body', 'noise'], ['TONE', 'dark', 'bright']],
  clap: [['SPREAD', 'tight', 'loose'], ['TONE', 'dark', 'bright']],
  rimshot: [['TUNE', 'low', 'high']],
  'closed-hat': [['TONE', 'dark', 'bright']],
  'open-hat': [['TONE', 'dark', 'bright']],
  'low-tom': [['TUNE', 'low', 'high']],
  'mid-tom': [['TUNE', 'low', 'high']],
  'high-tom': [['TUNE', 'low', 'high']],
  crash: [['TONE', 'dark', 'bright']],
  ride: [['TONE', 'dark', 'bright']],
  cowbell: [['TUNE', 'low', 'high'], ['TONE', 'dark', 'bright']],
}

describe('sound registry', () => {
  it('lists 12 unique ids in row order', () => {
    expect(SOUND_IDS).toEqual(ROW_ORDER)
    expect(new Set(SOUND_IDS).size).toBe(12)
  })

  it('gives each sound 1–3 deep knobs matching sounds.md, with uppercase labels and lowercase ends', () => {
    for (const sound of SOUNDS) {
      expect(sound.knobs.length).toBeGreaterThanOrEqual(1)
      expect(sound.knobs.length).toBeLessThanOrEqual(3)
      expect(sound.knobs.map((k) => [k.label, k.low, k.high])).toEqual(DEEP_KNOBS[sound.id])
      for (const knob of sound.knobs) {
        expect(knob.label).toBe(knob.label.toUpperCase())
        expect(knob.low).toBe(knob.low.toLowerCase())
        expect(knob.high).toBe(knob.high.toLowerCase())
        expect(knob.key).toBe(knob.label.toLowerCase())
      }
      expect(new Set(sound.knobs.map((k) => k.key)).size).toBe(sound.knobs.length)
    }
  })

  it('never puts Level or Decay among the deep knobs', () => {
    for (const sound of SOUNDS) {
      expect(sound.knobs.map((k) => k.key)).not.toContain('level')
      expect(sound.knobs.map((k) => k.key)).not.toContain('decay')
    }
    expect([LEVEL_KNOB.key, DECAY_KNOB.key]).toEqual(['level', 'decay'])
  })

  it('has a default in 0–1 for every knob, including Level and Decay, and nothing else', () => {
    for (const sound of SOUNDS) {
      const keys = ['level', 'decay', ...sound.knobs.map((k) => k.key)]
      expect(Object.keys(sound.defaults).sort()).toEqual(keys.sort())
      for (const value of Object.values(sound.defaults)) {
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThanOrEqual(1)
      }
    }
  })

  it('uses uppercase names and color tokens that exist in theme.css', () => {
    for (const sound of SOUNDS) {
      expect(sound.name).toBe(sound.name.toUpperCase())
      expect(theme).toMatch(new RegExp(`--color-${sound.color}:\\s*#[0-9a-f]{6};`, 'i'))
    }
  })

  it('has the closed hat choke the open hat, and nothing else', () => {
    expect(CHOKES).toEqual({ 'closed-hat': 'open-hat' })
  })
})
