// @vitest-environment jsdom
// The static main screen (Story 1.2) rendered from the first-launch store.
import { render, within } from '@testing-library/svelte'
import { flushSync } from 'svelte'
import { beforeEach, describe, expect, it } from 'vitest'
import { focusSound } from '../../src/domain/actions'
import { GROOVES } from '../../src/domain/grooves'
import { SOUNDS } from '../../src/domain/sounds'
import { createFirstLaunchProject, createProjectStore, type ProjectStore } from '../../src/store'
import App from '../../src/ui/App.svelte'

let container: HTMLElement
let store: ProjectStore

beforeEach(() => {
  store = createProjectStore(createFirstLaunchProject())
  ;({ container } = render(App, { props: { store } }))
})

const zone = (name: string) => container.querySelector<HTMLElement>(`[data-zone="${name}"]`)!
const row = (id: string) => container.querySelector<HTMLElement>(`[data-row="${id}"]`)!
const stepsOf = (el: HTMLElement) => [...el.querySelectorAll<HTMLButtonElement>('[data-step]')]
const pressed = (el: HTMLElement) => stepsOf(el).flatMap((b, i) => (b.getAttribute('aria-pressed') === 'true' ? [i] : []))
const on = (steps: readonly boolean[]) => steps.flatMap((v, i) => (v ? [i] : []))
const text = (el: Element) => el.textContent!.replace(/\s+/g, ' ').trim()
const knobValue = (scope: Element, label: string) => Number(scope.querySelector<HTMLElement>(`[data-knob="${label}"]`)!.dataset.value)

describe('main screen', () => {
  it('draws every zone', () => {
    for (const name of ['top-bar', 'pattern-pads', 'status-line', 'step-grid', 'sound-panel']) {
      expect(zone(name), name).not.toBeNull()
    }
  })

  it('shows the top-bar controls in UX-DR8 order with their labels', () => {
    const controls = [...zone('top-bar').querySelectorAll<HTMLElement>('[data-control]')]
    expect(controls.map((c) => c.dataset.control)).toEqual([
      'PLAY',
      'REC',
      'PLAY TAKE',
      'BAR 000/256',
      'EXPORT',
      'TEMPO',
      'SWING',
      'ACCENT',
      'LENGTH',
      'EMPTY GRID',
      'GROOVES',
    ])
    const bar = within(zone('top-bar'))
    expect(bar.getByRole('button', { name: 'PLAY' }).hasAttribute('disabled')).toBe(false)
    expect(bar.getByRole('button', { name: 'REC' }).hasAttribute('disabled')).toBe(false)
    expect(bar.getByRole('button', { name: 'PLAY TAKE' }).hasAttribute('disabled')).toBe(true)
    expect(bar.getByText('BAR 000/256').className).toContain('opacity-60')
    expect(bar.getByRole('button', { name: 'EXPORT' }).hasAttribute('disabled')).toBe(true)
    expect(bar.getByRole('button', { name: 'EMPTY GRID' })).toBeTruthy()
    expect(bar.getByRole('button', { name: 'GROOVES' })).toBeTruthy()
  })

  it('shows Tempo with its BPM readout, Swing and Accent with spec end labels, and LENGTH 16', () => {
    const control = (name: string) => zone('top-bar').querySelector<HTMLElement>(`[data-control="${name}"]`)!
    expect(text(control('TEMPO'))).toBe(`TEMPO ${GROOVES[0].tempo} BPM slow … fast`)
    expect(text(control('SWING'))).toBe('SWING straight … shuffle')
    expect(text(control('ACCENT'))).toBe('ACCENT subtle … hard')
    expect(knobValue(control('TEMPO'), 'TEMPO')).toBeCloseTo((GROOVES[0].tempo - 60) / 140, 10)
    expect(knobValue(control('SWING'), 'SWING')).toBeCloseTo((GROOVES[0].swing - 50) / 25, 10)
    expect(knobValue(control('ACCENT'), 'ACCENT')).toBe(0.5)
    expect(control('TEMPO').querySelector('svg')!.getAttribute('aria-label')).toBe(`TEMPO ${GROOVES[0].tempo} BPM`)
    expect(control('LENGTH').querySelector('[data-part="length"]')!.textContent).toBe('16')
    const [shorter, longer] = within(control('LENGTH')).getAllByRole('button')
    expect(shorter.hasAttribute('disabled')).toBe(false)
    expect(longer.hasAttribute('disabled')).toBe(true)
  })

  it('shows 16 pads with the has-steps dot on 01–12 and 01 playing', () => {
    const pads = [...zone('pattern-pads').querySelectorAll<HTMLElement>('[data-pad]')]
    expect(pads.map((p) => text(p))).toEqual(Array.from({ length: 16 }, (_, i) => String(i + 1).padStart(2, '0')))
    pads.forEach((pad, i) => {
      expect(pad.querySelector('[data-part="has-steps"]') !== null, `pad ${i + 1} dot`).toBe(i < 12)
      expect(pad.dataset.playing, `pad ${i + 1} playing`).toBe(String(i === 0))
    })
    expect(pads[0].getAttribute('aria-current')).toBe('true')
    expect(pads[0].className).toContain('bg-primary')
    expect(pads[1].className).not.toContain('bg-primary')
  })

  it('lists the 12 sound rows in registry order, then the white ACCENT lane', () => {
    const rows = [...zone('step-grid').querySelectorAll<HTMLElement>('[data-row]')]
    expect(rows.map((r) => r.dataset.row)).toEqual([...SOUNDS.map((s) => s.id), 'accent'])
    rows.slice(0, 12).forEach((r, i) => {
      expect(text(r.querySelector('[data-part="name"]')!)).toBe(SOUNDS[i].name)
      expect(r.style.getPropertyValue('--row-color')).toBe(`var(--color-${SOUNDS[i].color})`)
      expect(stepsOf(r)).toHaveLength(16)
      // Nothing is muted: the switch is off and the row is not dimmed.
      expect(within(r).getByRole('switch', { name: `MUTE ${SOUNDS[i].name}` }).getAttribute('aria-checked')).toBe('false')
      expect(r.querySelector('[data-part="name"]')!.className).toContain('text-(--row-color)')
      expect(stepsOf(r)[0].closest('.py-0\\.5')!.className).not.toContain('opacity-35')
      expect(r.querySelector('.opacity-35')).toBeNull()
      const track = GROOVES[0].pattern.tracks[SOUNDS[i].id]
      expect(knobValue(r, 'LVL')).toBe(track.level)
      expect(knobValue(r, 'DCY')).toBe(track.decay)
    })
    expect(text(row('accent').querySelector('[data-part="name"]')!)).toBe('ACCENT')
    expect(row('accent').style.getPropertyValue('--row-color')).toBe('var(--color-accent)')
    expect(stepsOf(row('accent'))).toHaveLength(16)
  })

  it('numbers the steps 1–16 along the top', () => {
    const numbers = zone('step-grid').querySelector('[data-part="step-numbers"]')!
    expect([...numbers.querySelectorAll('span')].map((n) => n.textContent)).toEqual(
      Array.from({ length: 16 }, (_, i) => String(i + 1)),
    )
  })

  it("shows pad 1's on-steps and accents", () => {
    const pattern = GROOVES[0].pattern
    for (const sound of SOUNDS) {
      expect(pressed(row(sound.id)), sound.id).toEqual(on(pattern.tracks[sound.id].steps))
    }
    expect(pressed(row('accent'))).toEqual(on(pattern.accent))
    // On steps are filled in the row color, off steps are dark-outlined.
    const kick = stepsOf(row('kick'))
    expect(kick[0].className).toContain('bg-(--row-color)')
    expect(kick[1].className).toContain('bg-surface-well')
    expect(kick[1].className).toContain('border-outline')
  })

  it('tints only the KICK row', () => {
    const tinted = [...container.querySelectorAll<HTMLElement>('[data-row][data-focused="true"]')]
    expect(tinted.map((r) => r.dataset.row)).toEqual(['kick'])
    expect(row('kick').className).toContain('color-mix')
    expect(row('snare').className).not.toContain('color-mix')
  })

  it('shows KICK in the sound panel with TUNE, ATTACK and DRIVE, their registry end labels, and no LVL or DCY', () => {
    const panel = zone('sound-panel')
    expect(text(panel.querySelector('[data-part="sound-name"]')!)).toBe('KICK')
    expect(panel.style.getPropertyValue('--row-color')).toBe('var(--color-kick)')
    const knobs = [...panel.querySelectorAll<HTMLElement>('[data-knob]')]
    const kick = SOUNDS[0]
    expect(knobs.map((k) => k.dataset.knob)).toEqual(['TUNE', 'ATTACK', 'DRIVE'])
    knobs.forEach((k, i) => {
      expect(k.querySelector('[data-part="range"]')!.textContent).toBe(`${kick.knobs[i].low} … ${kick.knobs[i].high}`)
      expect(Number(k.dataset.value)).toBe(GROOVES[0].pattern.tracks.kick.knobs[kick.knobs[i].key])
    })
    expect(panel.textContent).not.toMatch(/LVL|DCY|LEVEL|DECAY/)
  })

  it('follows the store: focusing SNARE moves the tint and the sound panel', () => {
    store.dispatch(focusSound, 'snare')
    flushSync()
    const tinted = [...container.querySelectorAll<HTMLElement>('[data-row][data-focused="true"]')]
    expect(tinted.map((r) => r.dataset.row)).toEqual(['snare'])
    expect(row('snare').className).toContain('color-mix')
    expect(row('kick').className).not.toContain('color-mix')
    const panel = zone('sound-panel')
    expect(text(panel.querySelector('[data-part="sound-name"]')!)).toBe('SNARE')
    expect(panel.style.getPropertyValue('--row-color')).toBe('var(--color-snare)')
    expect([...panel.querySelectorAll<HTMLElement>('[data-knob]')].map((k) => k.dataset.knob)).toEqual(['TUNE', 'SNAPPY', 'TONE'])
  })

  it('draws the choke bracket on the CLOSED HAT row, directly above OPEN HAT', () => {
    const brackets = container.querySelectorAll('[data-part="choke-bracket"]')
    expect(brackets).toHaveLength(1)
    expect(row('closed-hat').contains(brackets[0])).toBe(true)
    const rows = [...container.querySelectorAll<HTMLElement>('[data-row]')]
    expect(rows.indexOf(row('open-hat'))).toBe(rows.indexOf(row('closed-hat')) + 1)
  })

  it('reads READY in the status line', () => {
    expect(text(zone('status-line'))).toBe('STATUS READY')
  })

  it('uses uppercase labels and lowercase knob end labels throughout', () => {
    for (const range of container.querySelectorAll('[data-part="range"]')) {
      expect(range.textContent).toBe(range.textContent!.toLowerCase())
    }
    for (const label of container.querySelectorAll('[data-part="label"], [data-part="name"], button')) {
      const t = text(label)
      expect(t).toBe(t.toUpperCase())
    }
  })
})
