// The game's small pixel icons, one per thing a number stands for: drawn on an 8 by 9 grid, each a
// few runs of one colour, so they sit beside the pixel font at any whole scale. The HUD and the pad's
// panels read them from here, so a figure looks the same in flight and on the pad.
export type Glyph = { colour: string, runs: [fill: string, d: string][] }

export const GLYPHS = {
	coins: { colour: '#f5c84a', runs: [
		['#f5c84a', 'M2 1h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-1h1z'],
		['#c9952a', 'M3 3h2v4h-2z'],
		['#fff3b0', 'M2 2h1v1h-1z'],
	] },
	best: { colour: '#f1ead8', runs: [
		['#f5c84a', 'M1 1h6v3h-1v1h-1v1h-2v-1h-1v-1h-1z'],
		['#c9952a', 'M0 1h1v2h-1zM7 1h1v2h-1zM3 6h2v1h-2zM2 7h4v2h-4z'],
	] },
	fuel: { colour: '#6aa9ff', runs: [
		['#d6453b', 'M1 2h6v7H1z'],
		['#8c2a24', 'M2 0h3v2H2zM1 8h6v1H1z'],
		['#f2d16b', 'M6 0h1v2H6z'],
		['#2a0e0c', 'M2 3h1v1h1v1h1v1h1v1h-1v-1h-1v-1h-1v-1h-1zM5 3h1v1h-1v1h-1v-1h1z'],
	] },
	boosters: { colour: '#e8a04a', runs: [
		['#e8e1cf', 'M3 0h2v1h1v6h-4v-6h1z'],
		['#e8a04a', 'M2 7h4v1h-4z'],
		['#f2d16b', 'M3 8h2v1h-2z'],
	] },
	hull: { colour: '#4fbf6a', runs: [
		['#9fd8ff', 'M0 0h8v5h-1v2h-2v1h-2v-1h-2v-2h-1z'],
		['#3d8fd6', 'M1 1h6v4h-1v1h-1v1h-2v-1h-1v-1h-1z'],
		['#eaf6ff', 'M3 2h2v1h1v1h-1v1h-2v-1h-1v-1h1z'],
	] },
	mass: { colour: '#c8cfdf', runs: [
		['#8a93a8', 'M2 0h4v1h1v2h-1v-2h-4v2h-1v-2h1z'],
		['#c8cfdf', 'M1 3h6v1h1v5h-8v-5h1z'],
		['#5d6578', 'M1 8h6v1h-6z'],
	] },
	thrust: { colour: '#e8a04a', runs: [
		['#e8a04a', 'M3 0h2v2h1v2h1v3h-1v1h-4v-1h-1v-3h1v-2h1z'],
		['#f2d16b', 'M3 4h2v3h-2z'],
		['#c25a2a', 'M2 8h4v1h-4z'],
	] },
	dv: { colour: '#6aa9ff', runs: [
		['#6aa9ff', 'M3 0h2v1h1v1h1v1h1v1h-3v5h-2v-5h-3v-1h1v-1h1v-1h1z'],
		['#cfe2ff', 'M3 1h1v1h-1z'],
	] },
	drag: { colour: '#9fb3c8', runs: [
		['#9fb3c8', 'M0 2h5v1h-5zM5 1h2v1h-2zM7 2h1v1h-1zM0 5h7v1h-7zM2 8h4v1h-4zM6 7h1v1h-1z'],
	] },
	turn: { colour: '#b48cff', runs: [
		['#b48cff', 'M2 1h4v1h-4zM1 2h1v1h-1zM0 3h1v3h-1zM1 6h1v1h-1zM2 7h4v1h-4zM6 6h1v1h-1z'],
		['#e0d0ff', 'M5 0h3v3h-1v-2h-2z'],
	] },
	rail: { colour: '#c8cfdf', runs: [
		['#c8cfdf', 'M1 0h1v9h-1zM6 0h1v9h-1z'],
		['#8a93a8', 'M2 1h4v1h-4zM2 4h4v1h-4zM2 7h4v1h-4z'],
	] },
	height: { colour: '#7fd18b', runs: [
		['#5d6578', 'M4 4h1v1h1v1h1v1h1v2h-8v-2h1v-1h1v-1h1v-1h1z'],
		['#e8e1cf', 'M4 4h1v1h-1z'],
		['#7fd18b', 'M3 0h1v4h-1z'],
		['#e0806f', 'M4 0h3v1h-1v1h-2z'],
	] },
	time: { colour: '#c8cfdf', runs: [
		['#8a93a8', 'M2 1h4v1h-4zM1 2h1v1h-1zM6 2h1v1h-1zM0 3h1v3h-1zM7 3h1v3h-1zM1 6h1v1h-1zM6 6h1v1h-1zM2 7h4v1h-4z'],
		['#f1ead8', 'M3 3h1v2h2v1h-3z'],
	] },
	bubble: { colour: '#8fd0ff', runs: [
		['#3d8fd6', 'M2 1h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-1h1z'],
		['#0c0f18', 'M2 2h4v1h1v4h-1v1h-4v-1h-1v-4h1z'],
		['#8fd0ff', 'M2 2h2v1h-1v1h-1z'],
		['#e8e1cf', 'M3 4h2v2h-2z'],
	] },
	jets: { colour: '#cfe2ff', runs: [
		['#c8cfdf', 'M3 0h2v9h-2z'],
		['#5d6578', 'M2 3h1v3h-1zM5 3h1v3h-1z'],
		['#cfe2ff', 'M0 3h1v1h-1zM0 5h1v1h-1zM1 4h1v1h-1zM7 3h1v1h-1zM7 5h1v1h-1zM6 4h1v1h-1z'],
	] },
	// the three endings: the Earth's edge with a star over it, a rocket back on its pad, the Moon
	space: { colour: '#7fe0d0', runs: [
		['#2f6fd6', 'M0 7h1v-1h6v1h1v2h-8z'],
		['#7fe0d0', 'M1 5h6v1h-6zM0 6h1v1h-1zM7 6h1v1h-1z'],
		['#fff3b0', 'M3 1h2v1h1v1h-1v1h-2v-1h-1v-1h1z'],
	] },
	home: { colour: '#ff9a62', runs: [
		['#e8e1cf', 'M3 1h2v5h-2z'],
		['#ff9a62', 'M3 0h2v1h-2zM2 5h1v2h-1zM5 5h1v2h-1z'],
		['#8a93a8', 'M0 8h8v1h-8zM1 7h1v1h-1zM6 7h1v1h-1z'],
	] },
	moon: { colour: '#b9a0ff', runs: [
		['#dcd8c8', 'M2 1h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-1h1z'],
		['#98958a', 'M2 3h2v2h-2zM5 5h1v1h-1zM3 7h2v1h-2z'],
	] },
	ammo: { colour: '#f2d16b', runs: [
		['#f2d16b', 'M1 1h1v1h1v4h-3v-4h1zM5 1h1v1h1v4h-3v-4h1z'],
		['#c9952a', 'M0 6h3v3h-3zM4 6h3v3h-3z'],
	] },
} satisfies Record<string, Glyph>

export type GlyphId = keyof typeof GLYPHS
