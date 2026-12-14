// Engines past chemistry, the Heavy's last research: a fusion drive (a reactor drum wound with coils,
// its plasma let out through a magnetic nozzle, a ring of coils with nothing solid in the way) and an
// antimatter drive (a trap held on a truss over a wide dish the annihilation pushes on).
import { C } from './palette'
import { band, ball, cylinder, flat, light, line, solid } from './paint'
import type { Part } from './part'
import type { Rgb } from '../levels'

const COPPER: Rgb = [0.78, 0.45, 0.24]
const PLASMA: Rgb = [0.85, 0.45, 1]
const GLARE: Rgb = [0.55, 0.9, 1]

export const deep: Part[] = [
	{
		id: 'fusion-ring', name: 'Fusion drive', slot: 'engine', family: 'fusion', h: 8,
		draw: (ctx, d, t) => {
			cylinder(ctx, 0, -4, d * 0.62, 4, C.dark)
			for (const y of [-7.4, -6.2, -5]) band(ctx, 0, y, d * 0.66, 0.5, COPPER)
			// the magnetic nozzle: two coils either side of an open throat, the plasma between
			for (const s of [-1, 1]) solid(ctx, [[s * d * 0.18, -4], [s * d * 0.32, -4], [s * d * 0.42, 0], [s * d * 0.3, 0]], C.steel)
			flat(ctx, [[-d * 0.18, -4], [d * 0.18, -4], [d * 0.3, 0], [-d * 0.3, 0]], PLASMA, 0.55 + 0.15 * Math.sin(t * 5))
			light(ctx, 0, -1.5, d * 0.3, PLASMA, 0.5)
		},
	},
	{
		id: 'antimatter-core', name: 'Antimatter drive', slot: 'engine', family: 'antimatter', h: 9,
		draw: (ctx, d, t) => {
			// the truss down from the stage to the dish
			for (const s of [-1, 1]) line(ctx, [[s * d * 0.3, -9], [s * d * 0.12, -3]], C.steel, 0.3)
			line(ctx, [[-d * 0.3, -9], [d * 0.12, -3]], C.steel, 0.18, 0.8)
			line(ctx, [[d * 0.3, -9], [-d * 0.12, -3]], C.steel, 0.18, 0.8)
			ball(ctx, 0, -6.4, d * 0.16, C.dark)
			light(ctx, 0, -6.4, d * 0.1, GLARE, 0.6 + 0.3 * Math.sin(t * 7))
			// the dish, wide and shallow
			solid(ctx, [[-d * 0.12, -3], [d * 0.12, -3], [d * 0.55, -0.6], [d * 0.6, 0], [-d * 0.6, 0], [-d * 0.55, -0.6]], C.hull)
			line(ctx, [[-d * 0.6, 0], [d * 0.6, 0]], GLARE, 0.25, 0.9)
		},
	},
]
