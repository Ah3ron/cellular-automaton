<script>
	import { PanelLeftClose, PanelLeftOpen } from '@lucide/svelte';
	import Canvas from './Canvas.svelte';
	import Controls from './Controls.svelte';

	let showControls = $state(true);
</script>

<div class="bg-base-300 relative h-screen w-screen overflow-hidden">
	<div class="absolute top-0 left-0 z-50">
		<button
			type="button"
			class="btn btn-sm m-2 gap-1.5 shadow-md"
			aria-expanded={showControls}
			aria-controls="controls-panel"
			onclick={() => (showControls = !showControls)}
		>
			{#if showControls}
				<PanelLeftClose size={16} aria-hidden="true" />
				Hide controls
			{:else}
				<PanelLeftOpen size={16} aria-hidden="true" />
				Show controls
			{/if}
		</button>
	</div>

	<div class="relative flex h-full">
		{#if showControls}
			<div
				id="controls-panel"
				class="border-base-200 bg-base-100 absolute top-0 left-0 z-40 h-full w-80 max-w-full overflow-y-auto border-r shadow-lg"
			>
				<Controls />
			</div>
		{/if}
		<Canvas class="flex-1" />
	</div>
</div>
