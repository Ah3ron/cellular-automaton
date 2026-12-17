<script>
	import { Plus, X } from '@lucide/svelte';
	import { settings } from '#lib/settings.svelte';
	import { cleanHex, cssHex } from '#lib/color';
	import ColorPicker from './ColorPicker.svelte';

	let pickerIndex = $state(null);
	let pickerAnchor = $state({ x: 0, y: 0 });

	const addColor = () => {
		settings.colors = [...settings.colors, 'ffffff'];
	};

	const removeColor = (index) => {
		if (settings.colors.length > 1) {
			settings.colors = settings.colors.filter((_, i) => i !== index);
		}
	};

	const updateColor = (index, value) => {
		settings.colors = settings.colors.map((c, i) => (i === index ? value : c));
	};

	const openPicker = (index, event) => {
		const rect = event.currentTarget.getBoundingClientRect();
		pickerAnchor = {
			x: event.detail === 0 ? rect.left : event.clientX,
			y: event.detail === 0 ? rect.top : event.clientY
		};
		pickerIndex = index;
	};

	const closePicker = () => {
		pickerIndex = null;
	};
</script>

<div class="space-y-1">
	<div class="label">
		<span class="text-base-content/70 text-sm">Colors ({settings.colors.length})</span>
	</div>
	<div class="space-y-2">
		{#each settings.colors as color, i}
			<div class="flex items-center gap-2">
				<button
					type="button"
					class="btn btn-sm border-base-content/25 hover:ring-primary/40 size-8 border-2 p-0 shadow-sm transition-shadow hover:ring-2"
					style="background-color: {cssHex(color)}"
					aria-label={`Change color ${i + 1}`}
					aria-haspopup="dialog"
					aria-expanded={pickerIndex === i}
					onclick={(e) => openPicker(i, e)}
				></button>
				<input
					type="text"
					class="input input-sm flex-1 font-mono uppercase"
					value={color}
					aria-label={`Color ${i + 1} hex value`}
					oninput={(e) => updateColor(i, cleanHex(e.target.value))}
				/>
				{#if settings.colors.length > 1}
					<button
						type="button"
						class="btn btn-square btn-ghost btn-sm text-base-content/70 hover:bg-base-200 hover:text-error"
						aria-label={`Remove color ${i + 1}`}
						onclick={() => removeColor(i)}
					>
						<X size={16} aria-hidden="true" />
					</button>
				{/if}
			</div>
		{/each}
		<button type="button" class="btn btn-sm btn-block gap-1.5" onclick={addColor}>
			<Plus size={16} aria-hidden="true" />
			Add color
		</button>
	</div>
</div>

{#if pickerIndex !== null}
	<ColorPicker
		color={settings.colors[pickerIndex] ?? '000000'}
		anchor={pickerAnchor}
		onchange={(value) => updateColor(pickerIndex, value)}
		onclose={closePicker}
	/>
{/if}
