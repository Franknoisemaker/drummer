<!--
  16 step buttons in 4 groups of 4 (UX-DR4): 4 px radius, filled in the row color (`--row-color`) when on,
  dark-outlined when off. 4 px gaps inside a group, 8 px between groups.
-->
<script lang="ts">
  let { steps, name }: { steps: readonly boolean[]; name: string } = $props()

  const GROUPS = [0, 1, 2, 3]
</script>

<div class="grid w-full min-w-0 grid-cols-4 gap-gutter-xs">
  {#each GROUPS as group (group)}
    <div class="grid grid-cols-4 gap-gutter-2xs">
      {#each GROUPS as offset (offset)}
        {@const step = group * 4 + offset}
        <button
          type="button"
          aria-label="{name} STEP {step + 1}"
          aria-pressed={steps[step]}
          data-step={step}
          class={[
            'h-full min-h-8 w-full min-w-8 rounded-sm border transition-colors',
            steps[step] ? 'border-(--row-color) bg-(--row-color)' : 'border-outline bg-surface-well',
          ]}
        ></button>
      {/each}
    </div>
  {/each}
</div>
