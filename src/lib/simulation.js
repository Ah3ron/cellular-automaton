// Cell state is an index in 0..colorCount-1.
export function createGrid(rows, cols) {
	return new Uint8Array(rows * cols);
}

export function fillRandom(grid, colorCount) {
	for (let i = 0; i < grid.length; i++) grid[i] = (Math.random() * colorCount) | 0;
}

// Precompute the 8 toroidal neighbor indices for every cell.
export function createNeighborTable(rows, cols) {
	const neighbors = new Int32Array(rows * cols * 8);
	let k = 0;
	for (let y = 0; y < rows; y++) {
		const up = (y === 0 ? rows - 1 : y - 1) * cols;
		const mid = y * cols;
		const down = (y === rows - 1 ? 0 : y + 1) * cols;
		for (let x = 0; x < cols; x++) {
			const left = x === 0 ? cols - 1 : x - 1;
			const right = x === cols - 1 ? 0 : x + 1;
			neighbors[k++] = up + left;
			neighbors[k++] = up + x;
			neighbors[k++] = up + right;
			neighbors[k++] = mid + left;
			neighbors[k++] = mid + right;
			neighbors[k++] = down + left;
			neighbors[k++] = down + x;
			neighbors[k++] = down + right;
		}
	}
	return neighbors;
}

export function step(grid, next, neighbors, colorCount) {
	const n = grid.length;
	for (let i = 0; i < n; i++) {
		const current = grid[i];
		const target = current + 1 === colorCount ? 0 : current + 1;
		const p = i * 8;
		const count =
			(grid[neighbors[p]] === target) +
			(grid[neighbors[p + 1]] === target) +
			(grid[neighbors[p + 2]] === target) +
			(grid[neighbors[p + 3]] === target) +
			(grid[neighbors[p + 4]] === target) +
			(grid[neighbors[p + 5]] === target) +
			(grid[neighbors[p + 6]] === target) +
			(grid[neighbors[p + 7]] === target);
		next[i] = count >= 3 ? target : current;
	}
}

function normalizeHex(hex) {
	let h = String(hex || '');
	if (h.length === 3 && /^[0-9a-f]{3}$/i.test(h)) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
	return /^[0-9a-f]{6}$/i.test(h) ? h : null;
}

export function cssHex(hex) {
	const h = normalizeHex(hex);
	return h ? `#${h}` : '#000000';
}

// Pack an RGBA color into the native little-endian Uint32 layout of ImageData.
export function packHex(hex) {
	const h = normalizeHex(hex);
	if (!h) return 0xff000000;
	const n = parseInt(h, 16);
	return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
}
