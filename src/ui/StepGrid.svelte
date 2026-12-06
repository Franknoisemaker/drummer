<!--
  The grid zone (UX-DR9): step numbers along the top, the 12 sound rows in registry order, then the
  white ACCENT lane. A bracket joins the choking pair (closed hat → open hat).
  Rows share the zone's height equally; column widths scale with the app container (UX-DR15).
-->
<script lang="ts">
  import { CHOKES, SOUNDS, type Project } from '../store'
  import SoundRow from './SoundRow.svelte'
  import Steps from './Steps.svelte'

  let { project }: { project: Project } = $props()

  const pattern = $derived(project.patterns[project.playingPad])
  const GROUPS = [0, 1, 2, 3]
  const ROW = 'grid grid-cols-[var(--label-w)_minmax(0,1fr)_var(--end-w)] gap-(--col-gap) px-gutter-2xs'

  /** The choker's row draws the bracket down to the choked row, which must be the next row. */
  function bracketStarts(index: number) {
    const choked = CHOKES[SOUNDS[index].id]
    return choked !== undefined && SOUNDS[index + 1]?.id === choked
  }
</script>

<section
  data-zone="step-grid"
  aria-label="STEPS"
  class="flex min-h-0 flex-1 flex-col gap-gutter-2xs rounded-md border border-outline bg-surface-panel px-[clamp(12px,1.1cqw,16px)] py-gutter-xs [--col-gap:clamp(8px,0.85cqw,12px)] [--end-w:104px] [--label-w:clamp(108px,8.6cqw,124px)]"
>
  <div class="{ROW} items-center border-b border-outline pb-gutter-2xs">
    <span class="pl-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">SOUND</span>
    <div class="grid grid-cols-4 gap-gutter-xs" data-part="step-numbers">
      {#each GROUPS as group (group)}
        <div class="grid grid-cols-4 gap-gutter-2xs">
          {#each GROUPS as offset (offset)}
            <span class="text-center font-mono text-mono-sm text-on-surface-variant tabular-nums">{group * 4 + offset + 1}</span>
          {/each}
        </div>
      {/each}
    </div>
    <div class="grid grid-cols-3 gap-gutter-2xs text-center font-label text-label-sm text-on-surface-variant uppercase">
      <span>M</span><span>LVL</span><span>DCY</span>
    </div>
  </div>

  <div class="grid min-h-0 flex-1 grid-rows-[repeat(13,minmax(0,1fr))] gap-gutter-2xs">
    {#each SOUNDS as sound, i (sound.id)}
      <SoundRow
        {sound}
        track={pattern.tracks[sound.id]}
        focused={project.focusedSound === sound.id}
        muted={project.mute[sound.id]}
        chokeBracket={bracketStarts(i)}
      />
    {/each}

    <div data-row="accent" style:--row-color="var(--color-accent)" class="{ROW} min-h-0 items-stretch border-t border-outline">
      <div class="flex items-center gap-gutter-xs pl-gutter-xs font-label text-label-md text-(--row-color) uppercase" data-part="name">
        <span class="h-3.5 w-1.5 shrink-0 rounded-sm bg-(--row-color)"></span>
        <span>ACCENT</span>
      </div>
      <div class="flex min-w-0 py-0.5">
        <Steps steps={pattern.accent} name="ACCENT" />
      </div>
      <div></div>
    </div>
  </div>
</section>
