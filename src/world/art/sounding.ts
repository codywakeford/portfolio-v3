// The fourth tier's parts: amateur high-power rocketry, slender and fast. A fibreglass airframe,
// a graphite nozzle for a big solid motor, a small pressure-fed liquid engine, a long von Kármán
// nose, swept carbon fins.
import { C } from './palette'
import { band, cylinder, flat, line, solid } from './paint'
import { bell, type Part } from './part'
import type { Rgb } from '../levels'

const GLASS: Rgb = [0.86, 0.84, 0.72]
const STRIPE: Rgb = [0.95, 0.45, 0.15]
const GRAPHITE: Rgb = [0.2, 0.21, 0.23]

export const sounding: Part[] = [
	{
		id: 'fibreglass', name: 'Fibreglass airframe', slot: 'tank', family: 'structure', h: 24,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 24, GLASS)
			// the weave, faintly, and a builder's stripes
			for (let y = 1; y < 24; y += 1.6) line(ctx, [[-d / 2, -y], [d / 2, -y - 0.8]], GLASS, 0.12, 0.85)
			band(ctx, 0, -17, d, 1.4, STRIPE)
			band(ctx, 0, -19.2, d, 0.5, STRIPE)
			band(ctx, 0, -0.6, d, 0.6, C.dark)
		},
	},
	{
		id: 'graphite-nozzle', name: 'Graphite nozzle', slot: 'engine', family: 'solid', h: 4,
		draw: (ctx, d) => {
			flat(ctx, [[-d * 0.3, -4], [d * 0.3, -4], [d * 0.3, -3.2], [-d * 0.3, -3.2]], C.dark)
			solid(ctx, bell(0, d * 0.16, d * 0.34, 3.2), GRAPHITE)
			band(ctx, 0, -1.8, d * 0.5, 0.3, C.steel)
		},
	},
	{
		id: 'pressure-bell', name: 'Pressure-fed engine', slot: 'engine', family: 'kerosene', h: 5,
		draw: (ctx, d) => {
			// the pressurant bottle and its lines over a single bell
			cylinder(ctx, d * 0.24, -3.6, d * 0.16, 1.4, C.steel)
			line(ctx, [[d * 0.24, -2.2], [d * 0.08, -2.6]], C.steel, 0.2)
			line(ctx, [[-d * 0.2, -5], [-d * 0.1, -3]], C.tin, 0.25)
			flat(ctx, [[-d * 0.14, -5], [d * 0.14, -5], [d * 0.1, -3.4], [-d * 0.1, -3.4]], C.dark)
			solid(ctx, bell(0, d * 0.1, d * 0.28, 3.4), C.steel)
		},
	},
	{
		id: 'karman', name: 'Von Kármán nose', slot: 'nose', family: 'structure', h: 14,
		draw: (ctx, d) => {
			// the Haack curve: least drag for its length, a long fine point
			const pts: [number, number][] = []
			for (let i = 0; i <= 16; i++) {
				const th = Math.acos(1 - 2 * (i / 16))
				const r = d / 2 * Math.sqrt((th - Math.sin(2 * th) / 2) / Math.PI)
				pts.push([-r, -14 * (1 - i / 16)])
			}
			solid(ctx, [...pts, ...pts.slice().reverse().map(([x, y]) => [-x, y] as [number, number])], GLASS)
			solid(ctx, [[-d * 0.06, -12.6], [0, -14], [d * 0.06, -12.6]], C.black)
		},
	},
	{
		id: 'carbon-fins', name: 'Carbon fins', slot: 'fins', family: 'structure', h: 9,
		draw: (ctx, d) => {
			// swept back, thin, the weave catching the light along the edge
			for (const s of [-1, 1]) {
				flat(ctx, [[s * d / 2, -9], [s * d * 1.05, -2], [s * d * 1.05, 0.6], [s * d / 2, 0]], C.carbon, 1.4)
				line(ctx, [[s * d / 2, -9], [s * d * 1.05, -2]], C.steel, 0.15, 0.9)
			}
		},
	},
]
