import { performance } from 'node:perf_hooks';
import assert from 'node:assert/strict';
import { createGrid, createNeighborTable, step } from '../src/lib/simulation.js';
import { packHex } from '../src/lib/color.js';

// Reference implementation copied from the original Canvas.svelte update().
function originalStep(grid, nextGrid, rows, cols, colorCount) {
	const getIndex = (x, y) => y * cols + x;
	for (let y = 0; y < rows; y++) {
		for (let x = 0; x < cols; x++) {
			let count = 0;
			const current = grid[getIndex(x, y)];
			for (let dy = -1; dy <= 1; dy++) {
				for (let dx = -1; dx <= 1; dx++) {
					if (dx === 0 && dy === 0) continue;
					const ny = (y + dy + rows) % rows;
					const nx = (x + dx + cols) % cols;
					if (grid[getIndex(nx, ny)] === (current + 1) % colorCount) count++;
				}
			}
			nextGrid[getIndex(x, y)] = count >= 3 ? (current + 1) % colorCount : current;
		}
	}
}

function seededRandom(seed) {
	let s = seed >>> 0;
	return () => {
		s = (s + 0x6d2b79f5) | 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function makeGrid(rows, cols, colorCount, seed) {
	const rand = seededRandom(seed);
	const grid = createGrid(rows, cols);
	for (let i = 0; i < grid.length; i++) grid[i] = (rand() * colorCount) | 0;
	return grid;
}

function verify() {
	for (const [rows, cols] of [
		[3, 3],
		[8, 13],
		[31, 32],
		[32, 31],
		[27, 48]
	]) {
		for (const colorCount of [1, 2, 3, 5]) {
			const grid = makeGrid(rows, cols, colorCount, rows * 100 + cols + colorCount);
			const expected = createGrid(rows, cols);
			originalStep(grid, expected, rows, cols, colorCount);

			const actual = createGrid(rows, cols);
			const neighbors = createNeighborTable(rows, cols);
			step(grid, actual, neighbors, colorCount);
			assert.deepEqual(actual, expected, `${rows}x${cols} colors=${colorCount}`);
		}
	}
	assert.equal(packHex('ff7eb6'), 0xffb67eff);
	assert.equal(packHex('fff'), 0xffffffff);
	assert.equal(packHex('zzz'), 0xff000000);
	console.log('Correctness: new step() matches the original rule on all cases.');
}

function median(values) {
	const sorted = [...values].sort((a, b) => a - b);
	return sorted[sorted.length >> 1];
}

function timePerTick(fn, warmup, iterations, rounds = 7) {
	for (let i = 0; i < warmup; i++) fn();
	const samples = [];
	for (let r = 0; r < rounds; r++) {
		const start = performance.now();
		for (let i = 0; i < iterations; i++) fn();
		samples.push((performance.now() - start) / iterations);
	}
	return median(samples);
}

function benchCase(rows, cols, colorCount) {
	const gridA = makeGrid(rows, cols, colorCount, 42);
	const gridB = makeGrid(rows, cols, colorCount, 43);
	const nextOriginal = createGrid(rows, cols);
	const nextNew = createGrid(rows, cols);
	const neighbors = createNeighborTable(rows, cols);

	let originalGrid = gridA;
	let originalNext = nextOriginal;
	let newGrid = gridB;
	let newNext = nextNew;

	const originalFn = () => {
		originalStep(originalGrid, originalNext, rows, cols, colorCount);
		[originalGrid, originalNext] = [originalNext, originalGrid];
	};
	const newFn = () => {
		step(newGrid, newNext, neighbors, colorCount);
		[newGrid, newNext] = [newNext, newGrid];
	};

	const originalMs = timePerTick(originalFn, 5, 20);
	const newMs = timePerTick(newFn, 20, 300);

	const palette = Array.from({ length: colorCount }, (_, i) =>
		packHex(['161616', 'be95ff', 'ff7eb6', '78a9ff', '42be65'][i])
	);
	const pixels = new Uint32Array(rows * cols);
	const renderMapMs = timePerTick(
		() => {
			for (let i = 0; i < newGrid.length; i++) pixels[i] = palette[newGrid[i]];
		},
		20,
		300
	);

	return { rows, cols, colorCount, cells: rows * cols, originalMs, newMs, renderMapMs };
}

verify();

const cases = [
	[90, 160, 3],
	[90, 160, 2],
	[90, 160, 5],
	[270, 480, 3],
	[270, 480, 2],
	[270, 480, 5]
];

console.log(
	'\n| Grid | Cells | Colors | Original update | Optimized update | Speedup | Pixel map |'
);
console.log('|---|---:|---:|---:|---:|---:|---:|');
for (const [rows, cols, colorCount] of cases) {
	const r = benchCase(rows, cols, colorCount);
	console.log(
		`| ${cols}x${rows} | ${r.cells} | ${r.colorCount} | ${r.originalMs.toFixed(3)} ms | ${r.newMs.toFixed(3)} ms | ${(r.originalMs / r.newMs).toFixed(1)}x | ${r.renderMapMs.toFixed(3)} ms |`
	);
}
