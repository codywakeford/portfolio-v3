// The Needle's parts: slim, and everything raked back. The Dart is a sounding rocket's fibreglass tube;
// the Black needle is black carbon over a ring of nine small engines; the Edge is one tall tank of
// hydrogen in orange foam, on one wide bell.
import { C } from './palette'
import { band, cylinder, flat, light, line, shade, solid } from './paint'
import { bell, type Part } from './part'
import type { Rgb } from '../levels'

const GLASS: Rgb = [0.9, 0.88, 0.8]
const STRIPE: Rgb = [0.95, 0.4, 0.16]
const GRAPHITE: Rgb = [0.24, 0.25, 0.28]
const CARBON: Rgb = [0.2, 0.21, 0.25]
const AMBER: Rgb = [1, 0.7, 0.25]
const TEAL: Rgb = [0.35, 0.8, 0.74]
const COPPER: Rgb = [0.78, 0.45, 0.24]

// the Haack curve: least drag for its length, a long fine point
function haack(r: number, h: number): [number, number][] {
	const side = Array.from({ length: 17 }, (_, i): [number, number] => {
		const th = Math.acos(1 - 2 * (i / 16))
		return [-r * Math.sqrt((th - Math.sin(2 * th) / 2) / Math.PI), -h * (1 - i / 16)]
	})
	return [...side, ...side.slice().reverse().map(([x, y]): [number, number] => [-x, y])]
}

export const needle: Part[] = [
	{
		id: 'fibreglass', name: 'Fibreglass airframe', slot: 'tank', family: 'structure', h: 27, d: 4.8, skin: GLASS,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 27, GLASS)
			// the motor's casing below, a builder's stripes, a hatch and the seam where it splits for its chute
			band(ctx, 0, 0, d, 8, STRIPE)
			band(ctx, 0, -8, d, 0.7, C.dark)
			band(ctx, 0, -10, d, 0.7, STRIPE)
			band(ctx, 0, -20, d, 0.6, [0.6, 0.58, 0.52])
			flat(ctx, [[-d * 0.12, -13], [d * 0.16, -13], [d * 0.16, -16], [-d * 0.12, -16]], C.dark, 1.3)
			band(ctx, 0, -25.4, d, 1.6, STRIPE)
		},
	},
	{
		id: 'graphite-nozzle', name: 'Graphite nozzle', slot: 'engine', family: 'solid', h: 4,
		draw: (ctx, d) => {
			cylinder(ctx, 0, -3, d * 0.74, 1, C.steel)
			solid(ctx, bell(0, d * 0.17, d * 0.4, 3), GRAPHITE)
			band(ctx, 0, -1.7, d * 0.5, 0.6, COPPER)
		},
	},
	{ id: 'karman', name: 'Von Kármán nose', slot: 'nose', family: 'structure', h: 14, draw: (ctx, d, _t, skin) => {
		solid(ctx, haack(d / 2, 14), skin)
		band(ctx, 0, -0.2, d * 0.99, 0.6, shade(skin, 0.55))
		solid(ctx, [[-d * 0.1, -12], [0, -14], [d * 0.1, -12]], C.can)
	} },
	{ id: 'spike', name: 'Needle spike', slot: 'nose', family: 'structure', h: 19, draw: (ctx, d, _t, skin) => {
		// a slimmer cone still, with a probe out ahead of it
		solid(ctx, haack(d / 2, 14), skin)
		band(ctx, 0, -4, d * 0.86, 0.6, TEAL)
		solid(ctx, [[-0.6, -12.4], [-0.35, -16], [0.35, -16], [0.6, -12.4]], C.steel)
		line(ctx, [[0, -15], [0, -19]], C.tin, 0.4)
	} },
	{
		id: 'swept', name: 'Swept fins', slot: 'fins', family: 'structure', h: 11,
		draw: (ctx, d) => {
			for (const s of [-1, 1]) {
				flat(ctx, [[s * d / 2, -11], [s * d * 1.1, -2.5], [s * d * 1.1, 1.4], [s * d / 2, -1]], STRIPE, s < 0 ? 1 : 0.6)
				flat(ctx, [[s * d * 0.92, -5.4], [s * d * 1.1, -2.5], [s * d * 1.1, 1.4], [s * d * 0.92, 0.6]], GLASS, s < 0 ? 1 : 0.6)
			}
		},
	},

	// the Black needle
	{
		id: 'black-carbon', name: 'Black carbon', slot: 'tank', family: 'structure', h: 36, d: 5.6, skin: CARBON,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 36, CARBON)
			// the weave catching the light, white frost where the oxygen is, thin amber lines, lit windows
			for (let y = 1; y < 36; y += 2.6) line(ctx, [[-d * 0.3, -y], [d * 0.02, -y - 1.3]], CARBON, 0.3, 1.7)
			for (const y of [6, 7.4, 26, 27.4]) band(ctx, 0, -y, d, 0.6, [0.5, 0.55, 0.62])
			band(ctx, 0, -31, d, 0.7, AMBER)
			band(ctx, 0, -2, d, 0.6, AMBER)
			line(ctx, [[d * 0.28, -3], [d * 0.28, -30]], [0.36, 0.38, 0.44], 0.4)
			for (const y of [15, 18, 21]) flat(ctx, [[-d * 0.14, -y], [d * 0.06, -y], [d * 0.06, -y - 1.4], [-d * 0.14, -y - 1.4]], C.hull)
			light(ctx, -d * 0.18, -33, 0.7, AMBER, 0.6)
		},
	},
	{
		id: 'nine-ring', name: 'Nine-engine ring', slot: 'engine', family: 'kerosene', h: 4.4,
		draw: (ctx, d) => {
			// a thrust plate, then the five of the nine nearest: small bells, the middle one deepest
			cylinder(ctx, 0, -3.3, d * 0.96, 1.1, GRAPHITE)
			for (const x of [-0.4, 0.4, -0.2, 0.2, 0]) {
				const h = x === 0 ? 3.4 : 3
				solid(ctx, bell(x * d, d * 0.04, d * 0.1, h).map(([px, py]): [number, number] => [px, py + h - 3.4]), x === 0 ? C.tin : C.steel)
			}
			line(ctx, [[-d * 0.42, -3], [d * 0.42, -3]], COPPER, 0.5)
		},
	},

	// the Edge
	{
		id: 'foam-tank', name: 'Foam-clad tank', slot: 'tank', family: 'hydrolox', h: 38, d: 7.6, skin: C.hull,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 38, C.foam)
			// foam sprayed on in rings, darkened in patches by the sun; a white skirt under it and collar over it
			for (let y = 8; y < 33; y += 3.2) band(ctx, 0, -y, d, 0.6, shade(C.foam, 0.86))
			for (const [x, y, w] of [[-0.3, 14, 0.24], [0.1, 20, 0.3], [-0.2, 27, 0.2], [0.05, 11, 0.16]]) flat(ctx, [[x * d, -y], [(x + w) * d, -y], [(x + w) * d, -y - 1.2], [x * d, -y - 1.2]], C.foam, 0.74)
			band(ctx, 0, 0, d, 5.4, C.hull)
			band(ctx, 0, -5.4, d, 0.6, C.dark)
			band(ctx, 0, -33.6, d, 4.4, C.hull)
			band(ctx, 0, -33, d, 0.6, C.dark)
			band(ctx, 0, -35.4, d, 0.9, TEAL)
			// the oxygen line down its side
			line(ctx, [[d * 0.3, -2], [d * 0.3, -34]], C.hull, 0.7, 0.75)
			for (let y = 9; y < 33; y += 6) line(ctx, [[d * 0.24, -y], [d * 0.38, -y]], C.dark, 0.5)
		},
	},
	{
		id: 'hydrolox-bell', name: 'Hydrogen engine', slot: 'engine', family: 'hydrolox', h: 6,
		draw: (ctx, d) => {
			flat(ctx, [[-d * 0.24, -6], [d * 0.24, -6], [d * 0.16, -4.4], [-d * 0.16, -4.4]], C.dark)
			for (const s of [-1, 1]) line(ctx, [[s * d * 0.3, -6], [s * d * 0.2, -4]], COPPER, 0.6)
			solid(ctx, bell(0, d * 0.13, d * 0.36, 4.6), C.steel)
			for (const y of [1.2, 2.4]) band(ctx, 0, -y, d * (0.66 - y * 0.06), 0.45, shade(C.steel, 0.7))
		},
	},
	{
		id: 'aerospike', name: 'Aerospike', slot: 'engine', family: 'hydrolox', h: 6,
		draw: (ctx, d) => {
			// a row of small chambers firing down the sides of a wedge
			cylinder(ctx, 0, -4.8, d * 0.92, 1.2, C.dark)
			for (let i = 0; i < 6; i++) solid(ctx, bell((i - 2.5) * d * 0.145, d * 0.03, d * 0.065, 1.7).map(([x, y]): [number, number] => [x, y - 3.2]), COPPER)
			solid(ctx, [[-d * 0.4, -3.3], [d * 0.4, -3.3], [d * 0.14, 0], [-d * 0.14, 0]], C.steel)
			for (const y of [1, 2]) line(ctx, [[-d * (0.12 + y * 0.08), -y], [d * (0.12 + y * 0.08), -y]], C.steel, 0.35, 0.55)
		},
	},
	{
		id: 'carbon-fins', name: 'Carbon fins', slot: 'fins', family: 'structure', h: 10,
		draw: (ctx, d) => {
			for (const s of [-1, 1]) {
				flat(ctx, [[s * d / 2, -10], [s * d * 0.96, -2.2], [s * d * 0.96, 1.2], [s * d / 2, 0]], CARBON, s < 0 ? 1.5 : 1)
				line(ctx, [[s * d / 2, -10], [s * d * 0.96, -2.2], [s * d * 0.96, 1.2]], TEAL, 0.4, 0.9)
			}
		},
	},
]
