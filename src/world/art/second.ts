// The second tier's parts, each rocket's trick made visible: the Black needle's black carbon and ring
// of nine swinging engines; the Ironclad's riveted iron hull and a ram for a nose (and the backyard's
// blunt one); the Steel ship's stainless skin, its flaps and big methane engine; the Moonshot's white
// and black stages.
import { C } from './palette'
import { band, cylinder, flat, light, line, solid } from './paint'
import { bell, ogive, type Part } from './part'
import type { Rgb } from '../levels'

const IRON: Rgb = [0.42, 0.4, 0.4]
const RIVET: Rgb = [0.7, 0.68, 0.64]
const STAINLESS: Rgb = [0.8, 0.82, 0.85]
const SOOT: Rgb = [0.3, 0.3, 0.32]
const AMBER: Rgb = [1, 0.7, 0.25]

export const second: Part[] = [
	// the Black needle
	{
		id: 'black-carbon', name: 'Black carbon', slot: 'tank', family: 'structure', h: 26,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 26, C.black)
			// the weave as a faint sheen, a thin amber line and the running light under it
			for (let y = 0; y < 26; y += 1.4) line(ctx, [[-d / 2, -y], [d / 2, -y - 1.4]], C.carbon, 0.12, 1.6)
			band(ctx, 0, -21.5, d, 0.35, AMBER)
			band(ctx, 0, -4, d, 0.25, C.carbon)
			light(ctx, -d * 0.18, -20.6, 0.5, AMBER, 0.7)
		},
	},
	{
		id: 'nine-ring', name: 'Nine-engine ring', slot: 'engine', family: 'kerosene', h: 4,
		draw: (ctx, d) => {
			// a thrust plate, then the five of the nine nearest: small bells, the middle one deepest
			flat(ctx, [[-d * 0.46, -4], [d * 0.46, -4], [d * 0.42, -3.3], [-d * 0.42, -3.3]], C.dark)
			for (const x of [-0.36, 0.36, -0.18, 0.18]) solid(ctx, bell(x * d, d * 0.04, d * 0.085, 2.8).map(([px, py]) => [px, py - 0.5] as [number, number]), C.steel)
			solid(ctx, bell(0, d * 0.05, d * 0.1, 3.3), C.steel)
		},
	},

	// the Ironclad, and the backyard's ram
	{
		id: 'ram', name: 'Ram nose', slot: 'nose', family: 'structure', h: 6,
		draw: (ctx, d) => {
			// a blunt steel cap, bolted on
			solid(ctx, [[-d / 2, 0], [-d * 0.46, -3.5], [-d * 0.28, -6], [d * 0.28, -6], [d * 0.46, -3.5], [d / 2, 0]], C.steel)
			band(ctx, 0, -0.5, d, 0.7, C.dark)
			for (const x of [-0.3, 0, 0.3]) line(ctx, [[x * d, -1.6], [x * d + 0.05, -1.6]], RIVET, 0.35)
		},
	},
	{
		id: 'iron-ram', name: 'Iron ram', slot: 'nose', family: 'structure', h: 10,
		draw: (ctx, d) => {
			// a wedge of plate with a hardened point and a toothed collar where it meets the hull
			solid(ctx, [[-d / 2, 0], [-d * 0.52, -2.2], [-d * 0.2, -8.5], [0, -10], [d * 0.2, -8.5], [d * 0.52, -2.2], [d / 2, 0]], IRON)
			solid(ctx, [[-d * 0.2, -8.5], [0, -10], [d * 0.2, -8.5], [d * 0.12, -7.6], [-d * 0.12, -7.6]], C.steel)
			band(ctx, 0, -1.2, d * 1.06, 1.2, C.dark)
			for (let x = -0.45; x <= 0.46; x += 0.15) solid(ctx, [[x * d - 0.3, -2.4], [x * d, -3.2], [x * d + 0.3, -2.4]], RIVET)
		},
	},
	{
		id: 'iron-hull', name: 'Iron hull', slot: 'tank', family: 'structure', h: 24,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 24, IRON)
			// overlapping plates, each riveted along its seam
			for (let y = 3; y < 24; y += 5) {
				band(ctx, 0, -y, d * 1.03, 0.6, C.dark)
				for (let x = -0.42; x <= 0.43; x += 0.14) line(ctx, [[x * d, -y - 1.1], [x * d + 0.05, -y - 1.1]], RIVET, 0.3)
			}
			band(ctx, 0, -14, d * 1.04, 2.4, C.black)
			for (const s of [-1, 1]) flat(ctx, [[s * d * 0.5, -12.5], [s * d * 0.54, -12.5], [s * d * 0.54, -15.5], [s * d * 0.5, -15.5]], C.hazard, 0.9)
		},
	},

	// the Steel ship
	{
		id: 'stainless', name: 'Stainless steel', slot: 'tank', family: 'structure', h: 30,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 30, STAINLESS)
			// the weld rings of its stacked barrels, and a dark band of heat tiles down its belly side
			for (let y = 3; y < 30; y += 3.4) band(ctx, 0, -y, d, 0.12, SOOT)
			flat(ctx, [[d * 0.22, 0], [d * 0.5, 0], [d * 0.5, -30], [d * 0.22, -30]], C.black, 1.2)
			for (let y = 1; y < 30; y += 1.2) line(ctx, [[d * 0.22, -y], [d * 0.5, -y]], C.dark, 0.08)
		},
	},
	{
		id: 'flaps', name: 'Flaps', slot: 'fins', family: 'structure', h: 9,
		draw: (ctx, d) => {
			// two broad flaps hinged to the hull, tiled on the side that meets the air falling back
			for (const s of [-1, 1]) {
				flat(ctx, [[s * d / 2, -8.5], [s * d * 0.95, -7.2], [s * d * 0.95, -0.4], [s * d / 2, 0]], STAINLESS, 0.95)
				flat(ctx, [[s * d * 0.8, -7.6], [s * d * 0.95, -7.2], [s * d * 0.95, -0.4], [s * d * 0.8, -0.2]], C.black, 1.4)
				line(ctx, [[s * d / 2, -8.5], [s * d / 2, 0]], C.dark, 0.3)
			}
		},
	},
	{
		id: 'full-flow-bell', name: 'Methane engine', slot: 'engine', family: 'kerosene', h: 5,
		draw: (ctx, d) => {
			// a skirt, three sea-level bells and the plumbing over them
			flat(ctx, [[-d * 0.5, -5], [d * 0.5, -5], [d * 0.46, -3.8], [-d * 0.46, -3.8]], SOOT)
			for (const x of [-0.27, 0.27]) solid(ctx, bell(x * d, d * 0.07, d * 0.15, 3.6), C.steel)
			solid(ctx, bell(0, d * 0.08, d * 0.17, 3.9), C.steel)
			line(ctx, [[-d * 0.18, -4.6], [d * 0.18, -4.2]], C.tin, 0.2)
		},
	},

	// the Moonshot
	{
		id: 'moon-tank', name: 'White and black stage', slot: 'tank', family: 'structure', h: 24,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 24, C.hull)
			// the roll pattern: black quarters, so the cameras below can see it turn
			flat(ctx, [[d * 0.1, -2], [d * 0.5, -2], [d * 0.5, -7], [d * 0.1, -7]], C.black)
			flat(ctx, [[-d * 0.5, -16], [-d * 0.1, -16], [-d * 0.1, -21], [-d * 0.5, -21]], C.black)
			band(ctx, 0, -0.6, d, 1.2, C.black)
			band(ctx, 0, -11.5, d, 0.3, C.steel)
		},
	},
	{
		id: 'lander', name: 'Lander', slot: 'nose', family: 'structure', h: 10,
		draw: (ctx, d) => {
			// a gold-foiled lander tucked under a fairing's open petals, its legs folded
			solid(ctx, ogive(d / 2, 10), C.hull)
			flat(ctx, [[-d * 0.3, -1], [d * 0.3, -1], [d * 0.24, -5], [-d * 0.24, -5]], C.gold, 0.95)
			for (const s of [-1, 1]) line(ctx, [[s * d * 0.24, -2], [s * d * 0.42, -0.4]], C.steel, 0.25)
		},
	},
]
