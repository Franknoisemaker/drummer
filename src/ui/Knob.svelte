<!--
  Round knob (UX-DR2): a colored value arc, its label and lowercase end labels.
  Display-only for now; Story 1.6 adds vertical drag.
  Sizes: mini (row Level/Decay; label and end labels are kept for screen readers only),
  standard (top bar) and large (sound panel).
-->
<script lang="ts">
  type Size = 'mini' | 'standard' | 'large'

  interface Props {
    /** Normalized value, 0–1. */
    value: number
    label: string
    low: string
    high: string
    size?: Size
    /** Color token name for the value arc, e.g. `kick` or `primary`. */
    color?: string
    /** Optional numeric readout shown next to the label (e.g. the BPM). */
    readout?: string
    unit?: string
  }

  let { value, label, low, high, size = 'standard', color = 'primary', readout, unit }: Props = $props()

  // Geometry per size: outer box (touch target), radius and stroke widths, in px.
  const GEOMETRY = {
    mini: { box: 32, r: 11, stroke: 2, pointer: 1.75 },
    standard: { box: 40, r: 15, stroke: 2.5, pointer: 2 },
    large: { box: 60, r: 23, stroke: 3.5, pointer: 2.5 },
  } as const

  const SWEEP = 270
  const START = -135

  const g = $derived(GEOMETRY[size])
  const c = $derived(g.box / 2)
  const v = $derived(Math.min(1, Math.max(0, value)))
  const end = $derived(START + v * SWEEP)

  function point(angle: number, radius: number) {
    const rad = (angle * Math.PI) / 180
    return { x: c + radius * Math.sin(rad), y: c - radius * Math.cos(rad) }
  }

  function arc(from: number, to: number) {
    if (to - from < 0.5) return ''
    const a = point(from, g.r)
    const b = point(to, g.r)
    const large = to - from > 180 ? 1 : 0
    return `M ${a.x} ${a.y} A ${g.r} ${g.r} 0 ${large} 1 ${b.x} ${b.y}`
  }

  const tip = $derived(point(end, g.r * 0.62))
  const percent = $derived(Math.round(v * 100))
  const spoken = $derived(readout !== undefined ? [label, readout, unit].filter(Boolean).join(' ') : `${label} ${percent}%`)
</script>

<div class="flex items-center gap-gutter-2xs" data-knob={label} data-value={v}>
  <svg
    width={g.box}
    height={g.box}
    viewBox="0 0 {g.box} {g.box}"
    class="shrink-0 rounded-full"
    style:--knob-color="var(--color-{color})"
    role="img"
    aria-label={spoken}
  >
    <circle cx={c} cy={c} r={g.r} class="fill-surface-well stroke-outline" stroke-width={g.stroke} />
    <path
      d={arc(START, end)}
      fill="none"
      class="stroke-(--knob-color)"
      stroke-width={g.stroke}
      stroke-linecap="round"
      data-part="value-arc"
    />
    <line
      x1={c}
      y1={c}
      x2={tip.x}
      y2={tip.y}
      class="stroke-on-surface"
      stroke-width={g.pointer}
      stroke-linecap="round"
    />
  </svg>
  <!-- The svg already names the knob; mini knobs keep their text hidden from view and from assistive tech. -->
  <div
    class={['flex flex-col', size === 'mini' && 'sr-only', size === 'large' && 'gap-gutter-2xs']}
    aria-hidden={size === 'mini' ? 'true' : undefined}
  >
    <div class="flex items-baseline gap-gutter-2xs whitespace-nowrap">
      <span
        class={[
          'font-label uppercase',
          size === 'large' ? 'text-label-lg text-on-surface' : 'text-label-sm text-on-surface',
          readout !== undefined && 'text-on-surface-variant',
        ]}
        data-part="label">{label}</span
      >
      {#if readout !== undefined}
        <span class="font-mono text-mono-md tabular-nums text-on-surface" data-part="readout">{readout}</span>
        {#if unit}<span class="font-label text-label-sm uppercase text-on-surface-variant">{unit}</span>{/if}
      {/if}
    </div>
    <span class="font-label text-label-sm whitespace-nowrap text-on-surface-variant" data-part="range">{low} … {high}</span>
  </div>
</div>
