<script>
	import { Pause, Play } from '@lucide/svelte';
	import { settings } from '#lib/settings.svelte';
	import ColorList from '#lib/components/ColorList.svelte';
</script>

<div class="space-y-6 p-4 pt-14">
	<div class="space-y-1">
		<button
			type="button"
			class="btn btn-block gap-2 {settings.paused ? 'btn-error' : 'btn-success'}"
			aria-pressed={settings.paused}
			onclick={() => (settings.paused = !settings.paused)}
		>
			{#if settings.paused}
				<Play size={16} aria-hidden="true" />
				Resume
			{:else}
				<Pause size={16} aria-hidden="true" />
				Pause
			{/if}
		</button>
	</div>

	<ColorList />

	<div class="space-y-1">
		<label for="cell-size" class="label">
			<span class="text-base-content/70 text-sm">Cell Size: {settings.cellSize}px</span>
		</label>
		<input
			id="cell-size"
			type="range"
			min="4"
			max="24"
			bind:value={settings.cellSize}
			class="range range-xs"
		/>
		<div class="flex w-full justify-between px-2 text-xs">
			<span>4</span>
			<span>24</span>
		</div>
	</div>
</div>
