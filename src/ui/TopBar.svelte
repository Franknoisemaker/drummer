<!--
  Top bar (UX-DR8), in order: PLAY/STOP, REC, PLAY TAKE, bar counter, EXPORT, TEMPO, SWING, ACCENT,
  LENGTH stepper, then EMPTY GRID and GROOVES. Story 1.2 draws every control in its resting state;
  later stories wire them up.
-->
<script lang="ts">
  import { ACCENT, LENGTH, SWING, TEMPO, type Project } from '../store'
  import Knob from './Knob.svelte'

  let { project }: { project: Project } = $props()

  const length = $derived(project.patterns[project.playingPad].length)
  const norm = (value: number, min: number, max: number) => (value - min) / (max - min)

  const button =
    'inline-flex min-h-9 min-w-8 shrink-0 items-center justify-center gap-gutter-2xs rounded-default font-label uppercase transition-colors'
  const secondary = `${button} border border-outline-strong bg-surface-elevated px-gutter-xs text-label-md text-on-surface`
  const dimmed = `${button} border border-outline bg-surface-well px-gutter-xs text-label-md text-on-surface-variant opacity-60`
</script>

<header
  data-zone="top-bar"
  class="flex shrink-0 items-center justify-between gap-(--bar-gap) rounded-md border border-outline bg-surface-panel px-(--bar-gap) py-gutter-2xs [--bar-gap:clamp(4px,calc(1.923cqw-17.3px),12px)]"
>
  <div class="flex shrink-0 items-center gap-(--bar-gap)">
    <button type="button" data-control="PLAY" aria-pressed="false" class="{button} bg-primary px-gutter-sm text-label-lg text-on-primary">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" class="fill-current"><path d="M4 2.5v11l9-5.5z" /></svg>
      <span>PLAY</span>
    </button>

    <button
      type="button"
      data-control="REC"
      aria-label="REC"
      aria-pressed="false"
      class="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-record transition-colors"
    >
      <span class="size-3 rounded-full border border-record"></span>
    </button>

    <button type="button" data-control="PLAY TAKE" disabled class={dimmed}>
      <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true" class="fill-current"><path d="M4 2.5v11l9-5.5z" /></svg>
      <span>PLAY TAKE</span>
    </button>

    <span
      data-control="BAR 000/256"
      class="shrink-0 font-mono text-mono-sm whitespace-nowrap text-on-surface-variant tabular-nums opacity-60">BAR 000/256</span
    >

    <button type="button" data-control="EXPORT" disabled class={dimmed}>
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" class="stroke-current" stroke-width="1.6">
        <path d="M8 10V2M5 5l3-3 3 3M3 8v5.5h10V8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <span>EXPORT</span>
    </button>
  </div>

  <div class="flex min-w-0 items-center gap-(--bar-gap)">
    <div data-control="TEMPO">
      <Knob
        value={norm(project.tempo, TEMPO.min, TEMPO.max)}
        label={TEMPO.label}
        low={TEMPO.low}
        high={TEMPO.high}
        readout={String(project.tempo)}
        unit="BPM"
      />
    </div>
    <div data-control="SWING">
      <Knob value={norm(project.swing, SWING.min, SWING.max)} label={SWING.label} low={SWING.low} high={SWING.high} />
    </div>
    <div data-control="ACCENT">
      <Knob value={project.accent} label={ACCENT.label} low={ACCENT.low} high={ACCENT.high} color="accent" />
    </div>

    <div role="group" aria-labelledby="length-label" data-control="LENGTH" class="flex shrink-0 items-center gap-gutter-xs border-l border-outline pl-(--bar-gap)">
      <span id="length-label" class="font-label text-label-sm text-on-surface-variant uppercase">{LENGTH.label}</span>
      <div class="inline-flex items-center rounded-sm border border-outline bg-surface-well">
        <button
          type="button"
          aria-label="SHORTER"
          disabled={length <= LENGTH.min}
          class="flex size-8 items-center justify-center text-on-surface-variant disabled:opacity-40"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" class="stroke-current" stroke-width="1.6"><path d="M2 6h8" /></svg>
        </button>
        <span class="w-8 text-center font-mono text-mono-md text-on-surface tabular-nums" data-part="length">{length}</span>
        <button
          type="button"
          aria-label="LONGER"
          disabled={length >= LENGTH.max}
          class="flex size-8 items-center justify-center text-on-surface-variant disabled:opacity-40"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" class="stroke-current" stroke-width="1.6"><path d="M2 6h8M6 2v8" /></svg>
        </button>
      </div>
    </div>
  </div>

  <div class="flex shrink-0 items-center gap-(--bar-gap)">
    <button type="button" data-control="EMPTY GRID" class={secondary}>EMPTY GRID</button>
    <button type="button" data-control="GROOVES" class={secondary}>GROOVES</button>
  </div>
</header>
