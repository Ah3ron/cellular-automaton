<script>
	import { settings } from '../stores';

	const presets = [
		'000000',
		'161616',
		'262626',
		'393939',
		'333333',
		'1a1c24',
		'3a3e4b',
		'f2f4f8',
		'ffffff',
		'08bdba',
		'3ddbd9',
		'78a9ff',
		'5687ff',
		'be95ff',
		'42be65',
		'ee5396',
		'ff7eb6',
		'e9436f',
		'd63a7f',
		'f5c2e7'
	];

	let pickerIndex = null;
	let pickerHsv = { h: 0, s: 0, v: 0 };
	let pickerAnchor = { x: 0, y: 0 };
	let draggingSv = false;
	let draggingHue = false;

	const addColor = () => {
		$settings.colors = [...$settings.colors, 'ffffff'];
	};

	const removeColor = (index) => {
		if ($settings.colors.length > 1) {
			$settings.colors = $settings.colors.filter((_, i) => i !== index);
		}
	};

	const updateColor = (index, value) => {
		$settings.colors = $settings.colors.map((c, i) => (i === index ? value : c));
	};

	const cleanHex = (value) => value.replace(/[^0-9a-f]/gi, '').slice(0, 6);

	const toCssColor = (value) => {
		let h = value;
		if (/^[0-9a-f]{3}$/i.test(h)) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
		return /^[0-9a-f]{6}$/i.test(h) ? `#${h}` : '#000000';
	};

	const hexToRgb = (hex) => {
		let h = String(hex || '');
		if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
		if (!/^[0-9a-f]{6}$/i.test(h)) return { r: 0, g: 0, b: 0 };
		const n = parseInt(h, 16);
		return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
	};

	const rgbToHsv = ({ r, g, b }) => {
		const rn = r / 255;
		const gn = g / 255;
		const bn = b / 255;
		const max = Math.max(rn, gn, bn);
		const min = Math.min(rn, gn, bn);
		const d = max - min;
		let h = 0;
		if (d !== 0) {
			if (max === rn) h = ((gn - bn) / d) % 6;
			else if (max === gn) h = (bn - rn) / d + 2;
			else h = (rn - gn) / d + 4;
			h *= 60;
			if (h < 0) h += 360;
		}
		return { h, s: max === 0 ? 0 : d / max, v: max };
	};

	const hsvToRgb = ({ h, s, v }) => {
		const hh = (((h % 360) + 360) % 360) / 60;
		const c = v * s;
		const x = c * (1 - Math.abs((hh % 2) - 1));
		const m = v - c;
		let r = 0;
		let g = 0;
		let b = 0;
		if (hh < 1) [r, g, b] = [c, x, 0];
		else if (hh < 2) [r, g, b] = [x, c, 0];
		else if (hh < 3) [r, g, b] = [0, c, x];
		else if (hh < 4) [r, g, b] = [0, x, c];
		else if (hh < 5) [r, g, b] = [x, 0, c];
		else [r, g, b] = [c, 0, x];
		return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
	};

	const rgbToHex = ({ r, g, b }) =>
		[r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');

	const hsvToHex = (hsv) => rgbToHex(hsvToRgb(hsv));

	const clamp01 = (n) => Math.min(1, Math.max(0, n));

	const openPicker = (index, event) => {
		const rect = event.currentTarget.getBoundingClientRect();
		pickerAnchor = {
			x: event.detail === 0 ? rect.left : event.clientX,
			y: event.detail === 0 ? rect.top : event.clientY
		};
		pickerIndex = index;
		pickerHsv = rgbToHsv(hexToRgb($settings.colors[index] || '000000'));
	};

	const placeDialog = (node) => {
		const reposition = () => {
			const pad = 12;
			const maxX = Math.max(pad, window.innerWidth - node.offsetWidth - pad);
			const maxY = Math.max(pad, window.innerHeight - node.offsetHeight - pad);
			node.style.left = `${Math.min(Math.max(pad, pickerAnchor.x), maxX)}px`;
			node.style.top = `${Math.min(Math.max(pad, pickerAnchor.y), maxY)}px`;
		};
		reposition();
		window.addEventListener('resize', reposition);
		return { destroy: () => window.removeEventListener('resize', reposition) };
	};

	const closePicker = () => {
		pickerIndex = null;
	};

	const applyHsv = (next) => {
		pickerHsv = next;
		if (pickerIndex !== null) updateColor(pickerIndex, hsvToHex(next));
	};

	const onHexInput = (value) => {
		if (pickerIndex === null) return;
		const hex = cleanHex(value);
		updateColor(pickerIndex, hex);
		let h = hex;
		if (/^[0-9a-f]{3}$/i.test(h)) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
		if (/^[0-9a-f]{6}$/i.test(h)) pickerHsv = rgbToHsv(hexToRgb(h));
	};

	const updateSv = (e) => {
		const rect = e.currentTarget.getBoundingClientRect();
		applyHsv({
			...pickerHsv,
			s: clamp01((e.clientX - rect.left) / rect.width),
			v: clamp01(1 - (e.clientY - rect.top) / rect.height)
		});
	};

	const svDown = (e) => {
		draggingSv = true;
		e.currentTarget.setPointerCapture?.(e.pointerId);
		updateSv(e);
	};

	const svMove = (e) => {
		if (draggingSv) updateSv(e);
	};

	const svUp = () => {
		draggingSv = false;
	};

	const svKey = (e) => {
		const step = e.shiftKey ? 0.1 : 0.02;
		let { s, v } = pickerHsv;
		if (e.key === 'ArrowLeft') s -= step;
		else if (e.key === 'ArrowRight') s += step;
		else if (e.key === 'ArrowUp') v += step;
		else if (e.key === 'ArrowDown') v -= step;
		else return;
		e.preventDefault();
		applyHsv({ ...pickerHsv, s: clamp01(s), v: clamp01(v) });
	};

	const updateHue = (e) => {
		const rect = e.currentTarget.getBoundingClientRect();
		const h = clamp01((e.clientX - rect.left) / rect.width) * 360;
		applyHsv({ ...pickerHsv, h: h >= 360 ? 0 : h });
	};

	const hueDown = (e) => {
		draggingHue = true;
		e.currentTarget.setPointerCapture?.(e.pointerId);
		updateHue(e);
	};

	const hueMove = (e) => {
		if (draggingHue) updateHue(e);
	};

	const hueUp = () => {
		draggingHue = false;
	};

	const hueKey = (e) => {
		const step = e.shiftKey ? 10 : 1;
		let h = pickerHsv.h;
		if (e.key === 'ArrowLeft') h -= step;
		else if (e.key === 'ArrowRight') h += step;
		else if (e.key === 'Home') h = 0;
		else if (e.key === 'End') h = 359;
		else return;
		e.preventDefault();
		applyHsv({ ...pickerHsv, h: ((h % 360) + 360) % 360 });
	};
</script>

<svelte:window
	on:keydown={(e) => {
		if (e.key === 'Escape') closePicker();
	}}
/>

<div class="space-y-6 p-4 pt-14">
	<div class="form-control">
		<button
			type="button"
			class="btn btn-block gap-2 {$settings.paused ? 'btn-error' : 'btn-success'}"
			aria-pressed={$settings.paused}
			on:click={() => ($settings.paused = !$settings.paused)}
		>
			{#if $settings.paused}
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="currentColor"
					class="size-4 shrink-0"
					aria-hidden="true"
				>
					<path d="m6 3 14 9-14 9V3Z" />
				</svg>
				Resume
			{:else}
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="currentColor"
					class="size-4 shrink-0"
					aria-hidden="true"
				>
					<rect x="6" y="4" width="4" height="16" rx="1" />
					<rect x="14" y="4" width="4" height="16" rx="1" />
				</svg>
				Pause
			{/if}
		</button>
	</div>

	<div class="form-control">
		<div class="label">
			<span class="label-text">Colors ({$settings.colors.length})</span>
		</div>
		<div class="space-y-2">
			{#each $settings.colors as color, i}
				<div class="flex items-center gap-2">
					<button
						type="button"
						class="btn btn-sm size-8 border-2 border-base-content/25 p-0 shadow-sm transition-shadow hover:ring-2 hover:ring-primary/40"
						style="background-color: {toCssColor(color)}"
						aria-label={`Change color ${i + 1}`}
						aria-haspopup="dialog"
						aria-expanded={pickerIndex === i}
						on:click={(e) => openPicker(i, e)}
					></button>
					<input
						type="text"
						class="input input-sm input-bordered flex-1 font-mono uppercase"
						value={color}
						aria-label={`Color ${i + 1} hex value`}
						on:input={(e) => updateColor(i, cleanHex(e.target.value))}
					/>
					{#if $settings.colors.length > 1}
						<button
							type="button"
							class="btn btn-square btn-ghost btn-sm text-base-content/70 hover:bg-base-200 hover:text-error"
							aria-label={`Remove color ${i + 1}`}
							on:click={() => removeColor(i)}
						>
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
								<path d="M18 6 6 18" />
								<path d="m6 6 12 12" />
							</svg>
						</button>
					{/if}
				</div>
			{/each}
			<button type="button" class="btn btn-sm btn-block gap-1.5" on:click={addColor}>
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
					<path d="M12 5v14" />
					<path d="M5 12h14" />
				</svg>
				Add color
			</button>
		</div>
	</div>

	<div class="form-control">
		<label for="cell-size" class="label">
			<span class="label-text">Cell Size: {$settings.cellSize}px</span>
		</label>
		<input
			id="cell-size"
			type="range"
			min="4"
			max="24"
			bind:value={$settings.cellSize}
			class="range range-xs"
		/>
		<div class="flex w-full justify-between px-2 text-xs">
			<span>4</span>
			<span>24</span>
		</div>
	</div>
</div>

{#if pickerIndex !== null}
	{@const currentColor = $settings.colors[pickerIndex] ?? '000000'}
	<div class="fixed inset-0 z-50">
		<button
			type="button"
			class="absolute inset-0 cursor-default"
			aria-label="Close color picker"
			tabindex="-1"
			on:click={closePicker}
		></button>
		<div
			role="dialog"
			aria-label="Color picker"
			use:placeDialog
			class="fixed z-10 w-[min(20rem,calc(100vw-1.5rem))] space-y-3 rounded-box border border-base-content/10 bg-base-100 p-3 shadow-2xl"
		>
			<div class="flex items-center justify-between">
				<h2 class="text-sm font-semibold">Pick color</h2>
				<button
					type="button"
					class="btn btn-square btn-ghost btn-sm"
					aria-label="Close"
					on:click={closePicker}
				>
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
						<path d="M18 6 6 18" />
						<path d="m6 6 12 12" />
					</svg>
				</button>
			</div>

			<div
				role="slider"
				tabindex="0"
				aria-label="Saturation and brightness"
				aria-valuemin="0"
				aria-valuemax="100"
				aria-valuenow={Math.round(pickerHsv.v * 100)}
				aria-valuetext={`Saturation ${Math.round(pickerHsv.s * 100)}%, brightness ${Math.round(pickerHsv.v * 100)}%`}
				class="relative h-36 w-full cursor-crosshair touch-none select-none overflow-hidden rounded-lg border border-base-content/10"
				style="background-color: hsl({pickerHsv.h}, 100%, 50%); background-image: linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent);"
				on:pointerdown={svDown}
				on:pointermove={svMove}
				on:pointerup={svUp}
				on:pointercancel={svUp}
				on:keydown={svKey}
			>
				<span
					class="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
					style="left: {pickerHsv.s * 100}%; top: {(1 - pickerHsv.v) *
						100}%; background-color: {toCssColor(currentColor)};"
				></span>
			</div>

			<div
				role="slider"
				tabindex="0"
				aria-label="Hue"
				aria-valuemin="0"
				aria-valuemax="360"
				aria-valuenow={Math.round(pickerHsv.h)}
				aria-valuetext={`Hue ${Math.round(pickerHsv.h)} degrees`}
				class="relative h-2.5 w-full cursor-pointer touch-none select-none rounded-full border border-base-content/10"
				style="background: linear-gradient(to right, #ff0000 0%, #ffff00 16.67%, #00ff00 33.33%, #00ffff 50%, #0000ff 66.67%, #ff00ff 83.33%, #ff0000 100%);"
				on:pointerdown={hueDown}
				on:pointermove={hueMove}
				on:pointerup={hueUp}
				on:pointercancel={hueUp}
				on:keydown={hueKey}
			>
				<span
					class="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
					style="left: {(pickerHsv.h / 360) *
						100}%; background-color: hsl({pickerHsv.h}, 100%, 50%);"
				></span>
			</div>

			<div class="flex items-center gap-2">
				<span
					class="size-8 shrink-0 rounded-md border border-base-content/20"
					style="background-color: {toCssColor(currentColor)}"
					aria-hidden="true"
				></span>
				<label
					class="input input-sm input-bordered flex flex-1 items-center gap-1 font-mono uppercase"
				>
					<span class="text-base-content/50">#</span>
					<input
						type="text"
						class="w-full bg-transparent outline-none"
						value={currentColor}
						maxlength="6"
						aria-label="Hex color"
						on:input={(e) => onHexInput(e.target.value)}
					/>
				</label>
			</div>

			<div class="space-y-1">
				<span class="text-xs font-medium text-base-content/70">Presets</span>
				<div class="grid grid-cols-10 gap-1">
					{#each presets as presetColor}
						<button
							type="button"
							class="aspect-square w-full rounded-md border border-base-content/15 transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-base-100 {currentColor.toLowerCase() ===
							presetColor
								? 'ring-2 ring-primary ring-offset-1 ring-offset-base-100'
								: ''}"
							style="background-color: #{presetColor}"
							aria-label={`Set color #${presetColor}`}
							aria-pressed={currentColor.toLowerCase() === presetColor}
							on:click={() => {
								if (pickerIndex === null) return;
								updateColor(pickerIndex, presetColor);
								pickerHsv = rgbToHsv(hexToRgb(presetColor));
							}}
						></button>
					{/each}
				</div>
			</div>

			<button type="button" class="btn btn-primary btn-sm btn-block" on:click={closePicker}>
				Done
			</button>
		</div>
	</div>
{/if}
