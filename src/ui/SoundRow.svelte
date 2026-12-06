<!--
  One sound row (UX-DR9): the name in the row color with a color chip, the 16 steps,
  then M / LVL / DCY. The focused row gets a soft tint of its color.
  Display-only for now: Story 1.5 wires the steps, Epic 2 the name, M, LVL and DCY.
-->
<script lang="ts">
  import { DECAY_KNOB, LEVEL_KNOB, type SoundSpec, type Track } from '../store'
  import Knob from './Knob.svelte'
  import Steps from './Steps.svelte'

  interface Props {
    sound: SoundSpec
    track: Track
    focused: boolean
    muted: boolean
    /** Draw the choke bracket from this row's label down to the next row's label. */
    chokeBracket?: boolean
  }

  let { sound, track, focused, muted, chokeBracket = false }: Props = $props()
</script>

<div
  data-row={sound.id}
  data-focused={focused}
  style:--row-color="var(--color-{sound.color})"
  class={[
    'grid min-h-0 grid-cols-[var(--label-w)_minmax(0,1fr)_var(--end-w)] items-stretch gap-(--col-gap) rounded-sm px-gutter-2xs transition-colors',
    focused && 'bg-[color-mix(in_srgb,var(--row-color)_12%,transparent)]',
  ]}
>
  <div class="relative flex min-w-0 items-center">
    {#if chokeBracket}
      <span
        data-part="choke-bracket"
        aria-hidden="true"
        class="absolute top-1/2 -left-0.5 h-[calc(100%+var(--spacing-gutter-2xs))] w-1.5 rounded-l-sm border-y-[1.5px] border-l-[1.5px] border-on-surface-variant"
      ></span>
    {/if}
    <button
      type="button"
      data-part="name"
      class={[
        'flex min-h-8 w-full min-w-8 items-center gap-gutter-xs rounded-sm pl-gutter-xs text-left font-label text-label-md whitespace-nowrap uppercase',
        muted ? 'text-on-surface-variant' : 'text-(--row-color)',
      ]}
    >
      <span class={['h-3.5 w-1.5 shrink-0 rounded-sm bg-(--row-color)', muted && 'opacity-35']}></span>
      <span>{sound.name}</span>
    </button>
  </div>

  <div class={['flex min-w-0 py-0.5', muted && 'opacity-35']}>
    <Steps steps={track.steps} name={sound.name} />
  </div>

  <div class="grid grid-cols-3 place-items-center gap-gutter-2xs">
    <button
      type="button"
      role="switch"
      aria-checked={muted}
      aria-label="MUTE {sound.name}"
      class={[
        'flex size-8 items-center justify-center rounded-sm border font-label text-label-md uppercase transition-colors',
        muted ? 'border-on-surface-variant bg-surface-elevated text-on-surface' : 'border-outline bg-surface-well text-on-surface-variant',
      ]}>M</button
    >
    <Knob size="mini" value={track.level} label={LEVEL_KNOB.label} low={LEVEL_KNOB.low} high={LEVEL_KNOB.high} color={sound.color} />
    <Knob size="mini" value={track.decay} label={DECAY_KNOB.label} low={DECAY_KNOB.low} high={DECAY_KNOB.high} color={sound.color} />
  </div>
</div>
