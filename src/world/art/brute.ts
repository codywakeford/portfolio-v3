// The Brute's parts: plate, rivets and blunt ends. The Steel can is a welded missile with a ram on it;
// the Ironclad one long iron cone with a hardened point; the Steel ship a stack of stainless rings,
// tiled in black down the side it falls home on.
import { C } from './palette'
import { band, cylinder, flat, line, shade, solid } from './paint'
import { bell, ogive, type Part } from './part'
import type { Rgb } from '../levels'

const IRON: Rgb = [0.46, 0.43, 0.43]
const RUST: Rgb = [0.66, 0.34, 0.2]
const RIVET: Rgb = [0.76, 0.72, 0.68]
const STAINLESS: Rgb = [0.84, 0.86, 0.9]
const TILE: Rgb = [0.13, 0.14, 0.17]
const BRASS: Rgb = [0.8, 0.62, 0.3]

const rivets = (ctx: CanvasRenderingContext2D, w: number, y: number) => {
	for (let i = -3; i <= 3; i++) line(ctx, [[i / 7 * w, -y], [i / 7 * w + 0.05, -y]], RIVET, 0.45, i > 1 ? 0.55 : 1)
}

export const brute: Part[] = [
	{
		id: 'steel', name: 'Welded steel', slot: 'tank', family: 'structure', h: 26, d: 7.4, skin: C.steel,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 26, C.steel)
			for (const y of [5.5, 12, 18.5]) band(ctx, 0, -y, d, 0.6, shade(C.steel, 0.6))
			// the tail painted dark, a quartered band up top, a stencilled block and weld lines
			band(ctx, 0, 0, d, 5, C.dark)
			flat(ctx, [[-d / 2, -20], [-d * 0.04, -20], [-d * 0.04, -24], [-d / 2, -24]], C.black, 1.4)
			flat(ctx, [[d * 0.26, -20], [d / 2, -20], [d / 2, -24], [d * 0.26, -24]], C.black)
			flat(ctx, [[-d * 0.24, -13.6], [d * 0.12, -13.6], [d * 0.12, -16.6], [-d * 0.24, -16.6]], C.traffic, 0.95)
			line(ctx, [[-d * 0.14, -14.2], [d * 0.02, -16]], C.hull, 0.6)
			line(ctx, [[d * 0.3, -5], [d * 0.3, -19]], C.dark, 0.5)
			rivets(ctx, d, 6.8)
			rivets(ctx, d, 19.4)
		},
	},
	{
		id: 'ram', name: 'Ram nose', slot: 'nose', family: 'structure', h: 6.6,
		draw: (ctx, d) => {
			solid(ctx, [[-d / 2, 0], [-d * 0.47, -3.6], [-d * 0.3, -6.6], [d * 0.3, -6.6], [d * 0.47, -3.6], [d / 2, 0]], C.steel)
			band(ctx, 0, -0.4, d * 1.05, 1.2, C.traffic)
			band(ctx, 0, -6, d * 0.62, 0.6, C.tin)
			rivets(ctx, d * 0.9, 2.8)
		},
	},
	{
		id: 'pressure-bell', name: 'Pressure-fed engine', slot: 'engine', family: 'kerosene', h: 5,
		draw: (ctx, d) => {
			// the pressurant bottles and their lines over a single bell
			for (const s of [-1, 1]) {
				cylinder(ctx, s * d * 0.3, -2.8, d * 0.16, 2.2, BRASS)
				line(ctx, [[s * d * 0.3, -2.8], [s * d * 0.1, -2.6]], C.tin, 0.45)
			}
			flat(ctx, [[-d * 0.14, -5], [d * 0.14, -5], [d * 0.1, -3.4], [-d * 0.1, -3.4]], C.dark)
			solid(ctx, bell(0, d * 0.1, d * 0.27, 3.8), C.steel)
			band(ctx, 0, -1.2, d * 0.42, 0.5, shade(C.steel, 0.65))
		},
	},
	{
		id: 'grid-fins', name: 'Grid fins', slot: 'fins', family: 'structure', h: 6,
		draw: (ctx, d) => {
			for (const s of [-1, 1]) {
				const x0 = s * d * 0.54
				const x1 = s * d * 0.92
				line(ctx, [[s * d / 2, -3], [x0, -3]], C.dark, 0.8)
				flat(ctx, [[x0, -6], [x1, -6], [x1, 0], [x0, 0]], C.dark, 1.1)
				for (let i = 0; i <= 3; i++) line(ctx, [[x0, -i * 2], [x1, -i * 2]], C.tin, 0.5, s < 0 ? 1 : 0.7)
				for (let i = 0; i <= 2; i++) line(ctx, [[x0 + (x1 - x0) * i / 2, 0], [x0 + (x1 - x0) * i / 2, -6]], C.tin, 0.5, s < 0 ? 1 : 0.7)
			}
		},
	},

	// the Ironclad: wide at the foot, a cone all the way up
	{
		id: 'iron-hull', name: 'Iron hull', slot: 'tank', family: 'structure', h: 27, d: 11, top: 6.4, skin: IRON,
		draw: (ctx, d) => {
			const at = (y: number) => d - (d - 6.4) * y / 27
			solid(ctx, [[-d / 2, 0], [d / 2, 0], [3.2, -27], [-3.2, -27]], IRON)
			// overlapping plates, each riveted along its seam, rust run down from some
			for (const y of [1, 6.4, 11.8, 17.2, 22.6]) {
				band(ctx, 0, -y, at(y) + 0.5, 0.7, C.dark)
				rivets(ctx, at(y), y + 1.8)
			}
			for (const [x, y, l] of [[-0.2, 11, 2.4], [0.12, 16.4, 3], [-0.05, 5.6, 2.6], [0.2, 21.6, 2]]) line(ctx, [[x * at(y), -y], [x * at(y), -y + l]], RUST, 0.5, 0.9)
			// a hazard band round its waist
			band(ctx, 0, -13.6, at(14.5) + 0.2, 2.2, C.hazard)
			for (let i = -3; i <= 3; i++) flat(ctx, [[i * 1.5, -13.6], [i * 1.5 + 0.75, -13.6], [i * 1.5 + 1.5, -15.8], [i * 1.5 + 0.75, -15.8]], C.black)
		},
	},
	{
		id: 'iron-ram', name: 'Iron ram', slot: 'nose', family: 'structure', h: 13,
		draw: (ctx, d) => {
			solid(ctx, [[-d / 2, 0], [-d * 0.3, -7], [0, -13], [d * 0.3, -7], [d / 2, 0]], IRON)
			// the hardened point, bright where it's been used, and a toothed collar
			solid(ctx, [[-d * 0.26, -7.8], [0, -13], [d * 0.26, -7.8]], C.tin)
			band(ctx, 0, -7.2, d * 0.62, 0.7, C.dark)
			band(ctx, 0, -0.2, d * 1.08, 1.4, C.dark)
			for (let i = -2; i <= 2; i++) solid(ctx, [[i * d * 0.22 - 0.6, -1.4], [i * d * 0.22, -3.2], [i * d * 0.22 + 0.6, -1.4]], RIVET)
		},
	},

	// the Steel ship
	{
		id: 'stainless', name: 'Stainless steel', slot: 'tank', family: 'structure', h: 39, d: 9, skin: STAINLESS,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 39, STAINLESS)
			// the weld rings of its stacked barrels, each catching the light a little differently
			for (let i = 0; i < 11; i++) band(ctx, 0, -i * 3.6 - 1.8, d, 1.8, shade(STAINLESS, i % 2 ? 0.93 : 0.86))
			for (let y = 3.6; y < 39; y += 3.6) band(ctx, 0, -y, d, 0.5, shade(STAINLESS, 0.6))
			// heat tiles down the side it falls on, their edge stepped
			for (let y = 0; y < 39; y += 1.8) {
				const x = d * (Math.round(y / 1.8) % 2 ? 0.2 : 0.26)
				flat(ctx, [[x, -y], [d / 2, -y], [d / 2, -Math.min(39, y + 1.8)], [x, -Math.min(39, y + 1.8)]], TILE, Math.round(y / 1.8) % 3 ? 1.25 : 0.9)
			}
			flat(ctx, [[-d * 0.26, -28.4], [-d * 0.02, -28.4], [-d * 0.02, -31.4], [-d * 0.26, -31.4]], C.traffic, 0.9)
		},
	},
	{
		id: 'steel-nose', name: 'Steel nose', slot: 'nose', family: 'structure', h: 14,
		draw: (ctx, d, _t, skin) => {
			for (const s of [-1, 1]) flat(ctx, [[s * d * 0.44, -1], [s * d * 0.86, -2], [s * d * 0.78, -6.4], [s * d * 0.38, -7.4]], s < 0 ? STAINLESS : TILE, s < 0 ? 0.8 : 1.4)
			solid(ctx, ogive(d / 2, 14), skin)
			band(ctx, 0, -3.4, d * 0.95, 0.5, shade(skin, 0.6))
			// the tiles carry on round the tip
			flat(ctx, [[d * 0.22, 0], [d * 0.5, 0], [d * 0.44, -5], [d * 0.3, -9.6], [d * 0.08, -13.4], [d * 0.1, -8]], TILE, 1.15)
			for (const x of [-0.24, -0.08]) flat(ctx, [[x * d, -6.4], [(x + 0.1) * d, -6.4], [(x + 0.1) * d, -7.8], [x * d, -7.8]], [0.35, 0.6, 0.85], 0.8)
		},
	},
	{
		id: 'full-flow-bell', name: 'Methane engine', slot: 'engine', family: 'kerosene', h: 5.4,
		draw: (ctx, d) => {
			// a skirt, three sea-level bells and the plumbing over them
			cylinder(ctx, 0, -4.2, d, 1.2, shade(STAINLESS, 0.6))
			for (const s of [-1, 1]) solid(ctx, bell(s * d * 0.28, d * 0.07, d * 0.15, 4), C.steel)
			solid(ctx, bell(0, d * 0.08, d * 0.17, 4.4), C.tin)
			line(ctx, [[-d * 0.36, -4], [d * 0.36, -4]], BRASS, 0.55)
		},
	},
	{
		id: 'flaps', name: 'Flaps', slot: 'fins', family: 'structure', h: 12,
		draw: (ctx, d) => {
			for (const s of [-1, 1]) {
				const [c, k] = s < 0 ? [STAINLESS, 0.92] as const : [TILE, 1.5] as const
				flat(ctx, [[s * d / 2, -12], [s * d * 0.92, -8.6], [s * d * 0.98, -1], [s * d / 2, 0]], c, k)
				line(ctx, [[s * d * 0.92, -8.6], [s * d * 0.98, -1]], c, 0.5, k * 0.6)
				line(ctx, [[s * d / 2, -12], [s * d / 2, 0]], C.dark, 0.6)
			}
		},
	},
]
