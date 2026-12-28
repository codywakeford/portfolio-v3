// Boosters, strapped either side of the first stage in a pair: each a tank and a motor in one, with
// a pointed top so it parts the air on its own.
import { C } from './palette'
import { band, cylinder, flat, line, solid } from './paint'
import { bell, type Part } from './part'

export const boosters: Part[] = [
	{
		id: 'fireworks', name: 'Fireworks', slot: 'booster', family: 'solid', h: 7, d: 1.4,
		draw: (ctx, d) => {
			// a paper tube in its wrapper, a cone on top, the stick it came with
			line(ctx, [[d * 0.55, 0.6], [d * 0.55, -6.5]], C.plywood, 0.18)
			cylinder(ctx, 0, -0.4, d, 5, C.can)
			for (const y of [1.4, 2.8, 4.2]) band(ctx, 0, -y, d * 1.02, 0.35, C.hazard)
			solid(ctx, [[-d / 2, -5.4], [0, -7], [d / 2, -5.4]], C.hazard)
			solid(ctx, bell(0, d * 0.2, d * 0.34, 0.4), C.dark)
		},
	},
	{
		id: 'bundles', name: 'Firework bundles', slot: 'booster', family: 'solid', h: 9, d: 2.8,
		draw: (ctx, d) => {
			// three tubes a side, tied round twice
			for (const [x, h, c] of [[-0.32, 6.4, C.drum], [0.32, 6, C.can], [0, 7.2, C.hazard]] as const) {
				cylinder(ctx, x * d, -0.5, d * 0.36, h, c)
				solid(ctx, [[x * d - d * 0.18, -h - 0.5], [x * d, -h - 2], [x * d + d * 0.18, -h - 0.5]], C.hull)
			}
			for (const y of [2, 5]) band(ctx, 0, -y, d * 1.04, 0.6, C.tape)
			flat(ctx, [[-d * 0.4, -0.5], [d * 0.4, -0.5], [d * 0.3, 0], [-d * 0.3, 0]], C.dark)
		},
	},
	{
		id: 'srb', name: 'Strap-on solid', slot: 'booster', family: 'solid', h: 22, d: 3.4,
		draw: (ctx, d) => {
			cylinder(ctx, 0, -1.4, d, 17, C.hull)
			for (let y = 4; y < 17; y += 4.4) band(ctx, 0, -y, d * 1.05, 0.7, C.dark)
			band(ctx, 0, -14.6, d, 1.4, C.can)
			solid(ctx, [[-d / 2, -18.4], [-d * 0.32, -20.6], [0, -22], [d * 0.32, -20.6], [d / 2, -18.4]], C.hull)
			solid(ctx, bell(0, d * 0.24, d * 0.44, 1.4), C.dark)
		},
	},
]
