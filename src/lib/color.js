export const presets = [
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

export const cleanHex = (value) => value.replace(/[^0-9a-f]/gi, '').slice(0, 6);

export const isCompleteHex = (value) => /^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);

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

export function hexToRgb(hex) {
	let h = String(hex || '');
	if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
	if (!/^[0-9a-f]{6}$/i.test(h)) return { r: 0, g: 0, b: 0 };
	const n = parseInt(h, 16);
	return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHsv({ r, g, b }) {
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
}

export function hsvToRgb({ h, s, v }) {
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
}

export const rgbToHex = ({ r, g, b }) =>
	[r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');

export const hsvToHex = (hsv) => rgbToHex(hsvToRgb(hsv));

export const clamp01 = (n) => Math.min(1, Math.max(0, n));
