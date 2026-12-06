<!--
  The main screen (layout "B+", UX-DR15): top bar, then the pattern pads and status line on the left,
  the step grid above the sound panel on the right. One fixed-zone layout from 1180×820 to 1440×900:
  the frame is a size container and zone widths, gutters and rows scale with container units; nothing
  reflows and nothing scrolls. The store comes from main.ts (AD-19).
-->
<script lang="ts">
  import type { ProjectStore } from '../store'
  import PatternPads from './PatternPads.svelte'
  import SoundPanel from './SoundPanel.svelte'
  import StepGrid from './StepGrid.svelte'
  import TopBar from './TopBar.svelte'

  let { store }: { store: ProjectStore } = $props()

  const project = $derived(store.getProject())
</script>

<div
  data-zone="app"
  class="flex h-dvh w-full flex-col gap-(--zone-gap) bg-surface p-(--zone-gap) text-on-surface select-none [container-type:size] [--zone-gap:clamp(8px,0.85cqw,12px)]"
>
  <h1 class="sr-only">DRUMMER</h1>
  <TopBar {project} />
  <main class="grid min-h-0 flex-1 grid-cols-[clamp(196px,17.2cqw,248px)_minmax(0,1fr)] gap-(--zone-gap)">
    <PatternPads {project} />
    <div class="flex min-h-0 min-w-0 flex-col gap-(--zone-gap)">
      <StepGrid {project} />
      <SoundPanel {project} />
    </div>
  </main>
</div>
