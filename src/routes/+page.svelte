<script>
	import Canvas from './Canvas.svelte';
	import Controls from './Controls.svelte';

	let showControls = true;
</script>

<div class="relative h-screen w-screen overflow-hidden bg-base-300">
	<div class="absolute left-0 top-0 z-50">
		<button
			type="button"
			class="btn btn-sm m-2 gap-1.5 shadow-md"
			aria-expanded={showControls}
			aria-controls="controls-panel"
			on:click={() => (showControls = !showControls)}
		>
			{#if showControls}
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="size-4 shrink-0"
					aria-hidden="true"
				>
					<rect width="18" height="18" x="3" y="3" rx="2" />
					<path d="M9 3v18" />
					<path d="m16 15-3-3 3-3" />
				</svg>
				Hide controls
			{:else}
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="size-4 shrink-0"
					aria-hidden="true"
				>
					<rect width="18" height="18" x="3" y="3" rx="2" />
					<path d="M9 3v18" />
					<path d="m14 9 3 3-3 3" />
				</svg>
				Show controls
			{/if}
		</button>
	</div>

	<div class="relative flex h-full">
		{#if showControls}
			<div
				id="controls-panel"
				class="absolute left-0 top-0 z-40 h-full w-80 max-w-full overflow-y-auto border-r border-base-200 bg-base-100 shadow-lg"
			>
				<Controls />
			</div>
		{/if}
		<Canvas class="flex-1" />
	</div>
</div>
