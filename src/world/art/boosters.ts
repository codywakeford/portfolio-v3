// Boosters, strapped either side of the first stage in a pair: each a tank and a motor in one, with
// a pointed top so it parts the air on its own.
import { C } from './palette'
import { band, cylinder, line, solid } from './paint'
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
		id: 'srb', name: 'Strap-on solid', slot: 'booster', family: 'solid', h: 18, d: 2.4,
		draw: (ctx, d) => {
			cylinder(ctx, 0, -1.4, d, 14, C.solid)
			for (let y = 4; y < 15; y += 3.5) band(ctx, 0, -y, d * 1.03, 0.5, C.dark)
			solid(ctx, [[-d / 2, -15.4], [-d * 0.3, -17], [0, -18], [d * 0.3, -17], [d / 2, -15.4]], C.solid)
			solid(ctx, bell(0, d * 0.24, d * 0.44, 1.4), C.dark)
		},
	},
]
