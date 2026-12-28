// What research bolts on, so an upgraded rocket looks it: each sits at a height on the top stage (its
// tank h tall, d wide) or at the foot of the bottom one, and draws itself round the rocket's axis.
import { C } from './palette'
import { band, cylinder, flat, light, line, solid } from './paint'
import type { Rgb } from '../levels'

const TILE: Rgb = [0.13, 0.14, 0.17]

export type Gear = { at: 'top' | 'foot', wide: number, h: number, draw: (ctx: CanvasRenderingContext2D, d: number, h: number) => void }

// a small block of jets either side
const jets = (color: Rgb, n: number) => (ctx: CanvasRenderingContext2D, d: number, h: number) => {
	for (const s of [-1, 1]) {
		flat(ctx, [[s * d * 0.46, -h * 0.84], [s * (d / 2 + 0.9), -h * 0.84], [s * (d / 2 + 0.9), -h * 0.84 - 1.6], [s * d * 0.46, -h * 0.84 - 1.6]], color, s < 0 ? 1 : 0.65)
		for (let i = 0; i < n; i++) line(ctx, [[s * (d / 2 + 0.9), -h * 0.84 - 0.3 - i * 1], [s * (d / 2 + 1.5), -h * 0.84 - 0.3 - i * 1]], C.dark, 0.5)
	}
}

export const GEAR: Record<string, Gear> = {
	'cold-gas': { at: 'top', wide: 4, h: 0, draw: jets(C.tin, 1) },
	rcs: { at: 'top', wide: 4, h: 0, draw: jets(C.hull, 2) },
	radar: {
		at: 'top', wide: 6, h: 3, draw: (ctx, d, h) => {
			// a whip aerial and a small dish
			line(ctx, [[-d / 2, -h * 0.94], [-d / 2 - 1.3, -h * 0.94 - 2.6]], C.tin, 0.4)
			light(ctx, -d / 2 - 1.3, -h * 0.94 - 2.6, 0.6, C.beacon, 0.8)
		},
	},
	decals: {
		at: 'top', wide: 0, h: 0, draw: (ctx, d, h) => {
			flat(ctx, [[-d * 0.36, -h * 0.4], [-d * 0.06, -h * 0.4], [-d * 0.06, -h * 0.4 - 2], [-d * 0.36, -h * 0.4 - 2]], C.can)
			line(ctx, [[-d * 0.3, -h * 0.4 - 1], [-d * 0.12, -h * 0.4 - 1]], C.hull, 0.6)
		},
	},
	shield: { at: 'top', wide: 2, h: 0, draw: (ctx, d, h) => band(ctx, 0, -h + 1.4, d * 1.08, 1.2, C.steel) },
	springs: {
		at: 'top', wide: 2, h: 0, draw: (ctx, d, h) => {
			for (const y of [0.4, 2]) band(ctx, 0, -h + y + 1, d * 1.1, 0.8, C.steel)
		},
	},
	armour: {
		at: 'top', wide: 3, h: 0, draw: (ctx, d, h) => {
			// slabs hung down both sides
			for (const s of [-1, 1]) for (const y of [0.25, 0.5]) solid(ctx, [[s * d * 0.36, -h * y], [s * (d / 2 + 0.7), -h * y], [s * (d / 2 + 0.7), -h * (y + 0.2)], [s * d * 0.36, -h * (y + 0.2)]], C.steel)
		},
	},
	reactive: {
		at: 'top', wide: 4, h: 0, draw: (ctx, d, h) => {
			for (const s of [-1, 1]) for (let i = 0; i < 4; i++) flat(ctx, [[s * d * 0.4, -h * (0.12 + i * 0.17)], [s * (d / 2 + 0.9), -h * (0.12 + i * 0.17)], [s * (d / 2 + 0.7), -h * (0.24 + i * 0.17)], [s * d * 0.38, -h * (0.24 + i * 0.17)]], C.traffic, s < 0 ? 0.8 : 0.5)
		},
	},
	tiles: {
		at: 'top', wide: 0, h: 0, draw: (ctx, d, h) => {
			for (let i = 0; i < 6; i++) flat(ctx, [[d * 0.08, -h * (0.12 + i * 0.13)], [d * 0.22, -h * (0.12 + i * 0.13)], [d * 0.22, -h * (0.18 + i * 0.13)], [d * 0.08, -h * (0.18 + i * 0.13)]], TILE, 1.3)
		},
	},
	turret: {
		at: 'top', wide: 7, h: 2, draw: (ctx, d, h) => {
			cylinder(ctx, d / 2 + 0.5, -h * 0.66, 2, 2.2, C.dark)
			line(ctx, [[d / 2 + 0.7, -h * 0.66 - 1.6], [d / 2 + 2.6, -h * 0.66 - 4.2]], C.tin, 0.7)
		},
	},
	deflector: {
		at: 'top', wide: 5, h: 0, draw: (ctx, d, h) => {
			for (const s of [-1, 1]) line(ctx, [[s * (d / 2 + 1.3), -h + 4], [s * (d / 2 + 0.9), -h + 1], [s * d * 0.42, -h - 1]], C.accent, 0.6, s < 0 ? 1.1 : 0.8)
		},
	},
	bubble: {
		at: 'top', wide: 3, h: 0, draw: (ctx, d, h) => {
			for (const s of [-1, 1]) light(ctx, s * (d / 2 + 0.3), -h * 0.7, 1.1, C.accent, 0.6)
		},
	},
	shock: {
		at: 'top', wide: 3, h: 0, draw: (ctx, d, h) => {
			band(ctx, 0, -h + 2.6, d * 1.16, 1, C.dark)
			band(ctx, 0, -h + 1.4, d * 1.16, 0.6, C.gold)
		},
	},
	scoop: {
		at: 'top', wide: 5, h: 0, draw: (ctx, d, h) => {
			for (const s of [-1, 1]) solid(ctx, [[s * d * 0.45, -h * 0.5], [s * (d / 2 + 1.5), -h * 0.62], [s * (d / 2 + 1.5), -h * 0.62 - 1], [s * d * 0.45, -h * 0.62 - 1]], C.can)
		},
	},
	'moon-rig': {
		at: 'top', wide: 1, h: 0, draw: (ctx, d, h) => {
			band(ctx, 0, -h * 0.42, d * 1.04, 1, INK)
			for (const x of [-0.26, -0.06, 0.14]) light(ctx, x * d, -h * 0.42 - 0.5, 0.5, C.gold, 0.7)
		},
	},
	legs: {
		at: 'foot', wide: 6, h: 0, draw: (ctx, d) => {
			for (const s of [-1, 1]) {
				line(ctx, [[s * d * 0.44, -6.4], [s * (d / 2 + 1.6), -0.6]], C.tin, 0.7, s < 0 ? 1 : 0.7)
				line(ctx, [[s * d * 0.44, -2.6], [s * (d / 2 + 1.6), -0.6]], C.dark, 0.5)
				line(ctx, [[s * (d / 2 + 0.8), -0.4], [s * (d / 2 + 2.4), -0.4]], C.dark, 0.7)
			}
		},
	},
}
const INK: Rgb = [0.12, 0.13, 0.16]
