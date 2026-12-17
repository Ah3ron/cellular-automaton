<script>
	import { X } from '@lucide/svelte';
	import {
		presets,
		cleanHex,
		cssHex,
		hexToRgb,
		rgbToHsv,
		hsvToHex,
		isCompleteHex,
		clamp01
	} from '#lib/color';

	let { color = '000000', anchor = { x: 0, y: 0 }, onchange, onclose } = $props();

	let hsv = $state(rgbToHsv(hexToRgb(color)));
	let draggingSv = false;
	let draggingHue = false;

	const placeDialog = (node, initialAnchor) => {
		let currentAnchor = initialAnchor;
		const reposition = () => {
			const pad = 12;
			const maxX = Math.max(pad, window.innerWidth - node.offsetWidth - pad);
			const maxY = Math.max(pad, window.innerHeight - node.offsetHeight - pad);
			node.style.left = `${Math.min(Math.max(pad, currentAnchor.x), maxX)}px`;
			node.style.top = `${Math.min(Math.max(pad, currentAnchor.y), maxY)}px`;
		};
		reposition();
		window.addEventListener('resize', reposition);
		return {
			update(nextAnchor) {
				currentAnchor = nextAnchor;
				reposition();
			},
			destroy() {
				window.removeEventListener('resize', reposition);
			}
		};
	};

	const applyHsv = (next) => {
		hsv = next;
		onchange(hsvToHex(next));
	};

	const onHexInput = (value) => {
		const hex = cleanHex(value);
		onchange(hex);
		if (isCompleteHex(hex)) hsv = rgbToHsv(hexToRgb(hex));
	};

	const updateSv = (e) => {
		const rect = e.currentTarget.getBoundingClientRect();
		applyHsv({
			...hsv,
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
		let { s, v } = hsv;
		if (e.key === 'ArrowLeft') s -= step;
		else if (e.key === 'ArrowRight') s += step;
		else if (e.key === 'ArrowUp') v += step;
		else if (e.key === 'ArrowDown') v -= step;
		else return;
		e.preventDefault();
		applyHsv({ ...hsv, s: clamp01(s), v: clamp01(v) });
	};

	const updateHue = (e) => {
		const rect = e.currentTarget.getBoundingClientRect();
		const h = clamp01((e.clientX - rect.left) / rect.width) * 360;
		applyHsv({ ...hsv, h: h >= 360 ? 0 : h });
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
		let h = hsv.h;
		if (e.key === 'ArrowLeft') h -= step;
		else if (e.key === 'ArrowRight') h += step;
		else if (e.key === 'Home') h = 0;
		else if (e.key === 'End') h = 359;
		else return;
		e.preventDefault();
		applyHsv({ ...hsv, h: ((h % 360) + 360) % 360 });
	};

	const selectPreset = (preset) => {
		onchange(preset);
		hsv = rgbToHsv(hexToRgb(preset));
	};
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape') onclose();
	}}
/>

<div class="fixed inset-0 z-50">
	<button
		type="button"
		class="absolute inset-0 cursor-default"
		aria-label="Close color picker"
		tabindex="-1"
		onclick={onclose}
	></button>
	<div
		role="dialog"
		aria-label="Color picker"
		use:placeDialog={anchor}
		class="rounded-box border-base-content/10 bg-base-100 fixed z-10 w-[min(16rem,calc(100vw-1.5rem))] space-y-2 border p-2.5 shadow-2xl"
	>
		<div class="flex items-center justify-between">
			<h2 class="text-sm font-semibold">Pick color</h2>
			<button
				type="button"
				class="btn btn-square btn-ghost btn-sm"
				aria-label="Close"
				onclick={onclose}
			>
				<X size={16} aria-hidden="true" />
			</button>
		</div>

		<div
			role="slider"
			tabindex="0"
			aria-label="Saturation and brightness"
			aria-valuemin="0"
			aria-valuemax="100"
			aria-valuenow={Math.round(hsv.v * 100)}
			aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
			class="border-base-content/10 relative h-28 w-full cursor-crosshair touch-none overflow-hidden rounded-lg border bg-origin-border select-none"
			style="background-color: hsl({hsv.h}, 100%, 50%); background-image: linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent);"
			onpointerdown={svDown}
			onpointermove={svMove}
			onpointerup={svUp}
			onpointercancel={svUp}
			onkeydown={svKey}
		>
			<span
				class="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
				style="left: {hsv.s * 100}%; top: {(1 - hsv.v) * 100}%; background-color: {cssHex(color)};"
			></span>
		</div>

		<div
			role="slider"
			tabindex="0"
			aria-label="Hue"
			aria-valuemin="0"
			aria-valuemax="360"
			aria-valuenow={Math.round(hsv.h)}
			aria-valuetext={`Hue ${Math.round(hsv.h)} degrees`}
			class="border-base-content/10 relative h-2.5 w-full cursor-pointer touch-none rounded-full border select-none"
			style="background: linear-gradient(to right, #ff0000 0%, #ffff00 16.67%, #00ff00 33.33%, #00ffff 50%, #0000ff 66.67%, #ff00ff 83.33%, #ff0000 100%);"
			onpointerdown={hueDown}
			onpointermove={hueMove}
			onpointerup={hueUp}
			onpointercancel={hueUp}
			onkeydown={hueKey}
		>
			<span
				class="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
				style="left: {(hsv.h / 360) * 100}%; background-color: hsl({hsv.h}, 100%, 50%);"
			></span>
		</div>

		<div class="flex items-center gap-2">
			<span
				class="border-base-content/20 size-8 shrink-0 rounded-md border"
				style="background-color: {cssHex(color)}"
				aria-hidden="true"
			></span>
			<label class="input input-sm flex flex-1 items-center gap-1 font-mono uppercase">
				<span class="text-base-content/50">#</span>
				<input
					type="text"
					class="w-full bg-transparent outline-none"
					value={color}
					maxlength="6"
					aria-label="Hex color"
					oninput={(e) => onHexInput(e.target.value)}
				/>
			</label>
		</div>

		<div class="space-y-1">
			<span class="text-base-content/70 text-xs font-medium">Presets</span>
			<div class="grid grid-cols-10 gap-1">
				{#each presets as preset}
					<button
						type="button"
						class="border-base-content/15 focus-visible:ring-primary focus-visible:ring-offset-base-100 aspect-square w-full rounded-md border transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-offset-1 {color.toLowerCase() ===
						preset
							? 'ring-primary ring-offset-base-100 ring-2 ring-offset-1'
							: ''}"
						style="background-color: #{preset}"
						aria-label={`Set color #${preset}`}
						aria-pressed={color.toLowerCase() === preset}
						onclick={() => selectPreset(preset)}
					></button>
				{/each}
			</div>
		</div>

		<button type="button" class="btn btn-primary btn-sm btn-block" onclick={onclose}>Done</button>
	</div>
</div>
