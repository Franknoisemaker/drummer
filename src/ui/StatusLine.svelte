<!-- Status line under the pads (UX-DR13): a grey STATUS label and a mono value, READY when idle. -->
<script lang="ts">
  let { message = 'READY' }: { message?: string } = $props()
</script>

<div data-zone="status-line" role="status" class="flex min-h-7 items-center justify-between gap-gutter-xs border-t border-outline pt-gutter-xs">
  <span class="shrink-0 font-label text-label-sm text-on-surface-variant uppercase">STATUS</span>
  <span class="text-right font-mono text-mono-sm text-on-surface uppercase" data-part="status">{message}</span>
</div>
