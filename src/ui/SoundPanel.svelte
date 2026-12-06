<!--
  Sound panel (UX-DR10): the focused sound's name, large, in its color with a color bar, then its
  1–3 deep knobs, left-aligned, with no placeholders. Level and Decay never appear here. Fixed size.
-->
<script lang="ts">
  import { SOUNDS, type Project } from '../store'
  import Knob from './Knob.svelte'

  let { project }: { project: Project } = $props()

  const sound = $derived(SOUNDS.find((s) => s.id === project.focusedSound) ?? SOUNDS[0])
  const track = $derived(project.patterns[project.playingPad].tracks[sound.id])
</script>

<section
  data-zone="sound-panel"
  aria-label="SOUND"
  style:--row-color="var(--color-{sound.color})"
  class="flex h-24 shrink-0 items-center gap-gutter-lg rounded-md border border-outline bg-surface-panel px-[clamp(16px,1.7cqw,24px)]"
>
  <div class="flex w-56 shrink-0 items-center gap-gutter-sm">
    <div class="h-14 w-2 shrink-0 rounded-full bg-(--row-color)" data-part="color-bar"></div>
    <div class="flex flex-col gap-gutter-2xs">
      <span class="font-label text-label-sm text-on-surface-variant uppercase">SELECTED SOUND</span>
      <h2 class="font-display text-display-lg-mobile whitespace-nowrap text-(--row-color) uppercase" data-part="sound-name">
        {sound.name}
      </h2>
    </div>
  </div>

  <div class="flex items-center gap-gutter-lg">
    {#each sound.knobs as knob (knob.key)}
      <Knob size="large" value={track.knobs[knob.key] ?? 0} label={knob.label} low={knob.low} high={knob.high} color={sound.color} />
    {/each}
  </div>
</section>
