<!--
  Pattern pads (UX-DR5): a 4×4 block numbered 01–16. The playing pad is solid; a pad that holds steps
  shows a dot. The status line sits below the legend.
-->
<script lang="ts">
  import { hasSteps, type Project } from '../store'
  import StatusLine from './StatusLine.svelte'

  let { project }: { project: Project } = $props()

  const pad = (i: number) => String(i + 1).padStart(2, '0')
</script>

<aside
  data-zone="pattern-pads"
  class="flex min-h-0 flex-col justify-between gap-gutter-sm rounded-md border border-outline bg-surface-panel p-gutter-sm"
>
  <div class="flex flex-col gap-gutter-xs">
    <div class="flex items-center justify-between border-b border-outline pb-gutter-xs">
      <h2 class="font-label text-label-lg text-on-surface uppercase">PATTERNS</h2>
      <span class="font-mono text-mono-sm text-on-surface-variant tabular-nums">{pad(project.playingPad)}</span>
    </div>
    <div class="grid grid-cols-4 gap-gutter-2xs">
      {#each project.patterns as pattern, i (i)}
        {@const playing = i === project.playingPad}
        <button
          type="button"
          aria-label="PATTERN {pad(i)}"
          aria-current={playing ? 'true' : undefined}
          data-pad={i}
          data-playing={playing}
          class={[
            'relative flex h-12 min-w-8 items-center justify-center rounded-default border font-mono text-mono-md tabular-nums transition-colors',
            playing ? 'border-primary bg-primary text-on-primary' : 'border-outline bg-surface-well text-on-surface-variant',
          ]}
        >
          <span>{pad(i)}</span>
          {#if hasSteps(pattern)}
            <span
              data-part="has-steps"
              class={['absolute bottom-1.5 size-1.5 rounded-full', playing ? 'bg-on-primary' : 'bg-on-surface-variant']}
            ></span>
          {/if}
        </button>
      {/each}
    </div>
  </div>

  <div class="flex flex-col gap-gutter-sm">
    <ul class="flex flex-col gap-gutter-2xs border-t border-outline pt-gutter-xs">
      <li class="flex items-center gap-gutter-xs">
        <span class="inline-block size-2.5 rounded-sm bg-primary"></span>
        <span class="font-label text-label-sm text-on-surface-variant uppercase">PLAYING</span>
      </li>
      <li class="flex items-center gap-gutter-xs">
        <span class="inline-block size-2.5 rounded-sm border border-primary"></span>
        <span class="font-label text-label-sm text-on-surface-variant uppercase">QUEUED NEXT BAR</span>
      </li>
      <li class="flex items-center gap-gutter-xs">
        <span class="mx-0.5 inline-block size-1.5 rounded-full bg-on-surface-variant"></span>
        <span class="font-label text-label-sm text-on-surface-variant uppercase">HAS STEPS</span>
      </li>
    </ul>
    <StatusLine />
  </div>
</aside>
