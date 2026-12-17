<script>
	import { onMount } from 'svelte';
	import { settings } from '#lib/settings.svelte';
	import { createGrid, fillRandom, createNeighborTable, step } from '#lib/simulation';
	import { packHex, cssHex } from '#lib/color';

	let canvas = $state();
	let gap = $state();
	let ctx;
	let imageData;
	let pixels;

	let grid = new Uint8Array(0);
	let nextGrid = new Uint8Array(0);
	let neighbors = new Int32Array(0);
	let rows = 0;
	let cols = 0;
	let cellSize = 12;
	let colorCount = 1;
	let gridColorCount = 1;
	let palette = [0xff000000];
	let background = '#000000';

	let paused = false;
	let animationFrame = 0;
	let isMounted = $state(false);
	let lastCellSize = 0;
	let lastColors = null;

	const updateGap = () => {
		if (!gap) return;
		gap.style.width = `${cols * cellSize}px`;
		gap.style.height = `${rows * cellSize}px`;
		gap.style.backgroundImage =
			`linear-gradient(to right, transparent calc(100% - 1px), ${background} 0), ` +
			`linear-gradient(to bottom, transparent calc(100% - 1px), ${background} 0)`;
		gap.style.backgroundSize = `${cellSize}px ${cellSize}px`;
	};

	const rebuild = () => {
		const width = window.innerWidth;
		const height = window.innerHeight;
		cols = Math.ceil(width / cellSize);
		rows = Math.ceil(height / cellSize);

		canvas.width = cols;
		canvas.height = rows;
		canvas.style.width = `${cols * cellSize}px`;
		canvas.style.height = `${rows * cellSize}px`;
		imageData = ctx.createImageData(cols, rows);
		pixels = new Uint32Array(imageData.data.buffer);
		updateGap();

		grid = createGrid(rows, cols);
		nextGrid = createGrid(rows, cols);
		neighbors = createNeighborTable(rows, cols);
		fillRandom(grid, colorCount);
		gridColorCount = colorCount;
	};

	const render = () => {
		if (!pixels) return;
		for (let i = 0; i < grid.length; i++) pixels[i] = palette[grid[i]];
		ctx.putImageData(imageData, 0, 0);
	};

	const applyColors = (colors) => {
		const list = colors && colors.length ? colors : ['000000'];
		colorCount = list.length;
		palette = list.map(packHex);
		background = cssHex(list[0]);
		if (grid.length && gridColorCount !== colorCount) {
			for (let i = 0; i < grid.length; i++) {
				if (grid[i] >= colorCount) grid[i] %= colorCount;
			}
			gridColorCount = colorCount;
		}
		updateGap();
	};

	const advance = () => {
		step(grid, nextGrid, neighbors, colorCount);
		[grid, nextGrid] = [nextGrid, grid];
		render();
	};

	const loop = () => {
		if (!isMounted || paused) {
			animationFrame = 0;
			return;
		}
		advance();
		animationFrame = requestAnimationFrame(loop);
	};

	const start = () => {
		if (!isMounted || paused || animationFrame) return;
		animationFrame = requestAnimationFrame(loop);
	};

	const stop = () => {
		if (animationFrame) cancelAnimationFrame(animationFrame);
		animationFrame = 0;
	};

	const onResize = () => {
		if (!isMounted) return;
		rebuild();
		render();
	};

	const sync = (nextCellSize, nextColors, nextPaused) => {
		if (nextColors !== lastColors) {
			lastColors = nextColors;
			applyColors(nextColors);
			render();
		}
		if (nextCellSize !== lastCellSize) {
			lastCellSize = nextCellSize;
			cellSize = nextCellSize;
			rebuild();
			render();
		}
		if (nextPaused !== paused) {
			paused = nextPaused;
			if (paused) stop();
			else start();
		}
	};

	onMount(() => {
		isMounted = true;
		ctx = canvas.getContext('2d', { alpha: false });
		cellSize = settings.cellSize;
		lastCellSize = cellSize;
		lastColors = settings.colors;
		paused = !!settings.paused;
		applyColors(lastColors);
		rebuild();
		render();
		if (!paused) start();

		window.addEventListener('resize', onResize);
		return () => {
			isMounted = false;
			stop();
			window.removeEventListener('resize', onResize);
		};
	});

	$effect(() => {
		if (isMounted) sync(settings.cellSize, settings.colors, !!settings.paused);
	});
</script>

<div class="relative h-full w-full flex-1 overflow-hidden">
	<canvas bind:this={canvas} class="block" style="image-rendering: pixelated; touch-action: none;"
	></canvas>
	<div bind:this={gap} class="pointer-events-none absolute top-0 left-0"></div>
</div>
