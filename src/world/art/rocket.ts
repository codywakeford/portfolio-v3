// The rocket's parts. Each draws itself from y = 0 up to -h at a given diameter, so a rocket is a
// stack of them (build.ts). A part's look comes from its family, the way its engine works.
import { C } from './palette'
import { band, cylinder, flat, line, shade, solid } from './paint'
import { deep } from './deep'
import { bell, ogive, type Family, type Part, type Slot } from './part'
import { junk } from './junk'
import { boosters } from './boosters'
import { needle } from './needle'
import { brute } from './brute'
import { stacks } from './stack'

export type { Family, Part, Slot }

export const parts: Part[] = [
	...junk,
	...boosters,
	...needle,
	...brute,
	...stacks,
	...deep,
	// noses
	{ id: 'ogive', name: 'Ogive', slot: 'nose', family: 'structure', h: 10, draw: (ctx, d, _t, skin) => {
		solid(ctx, ogive(d / 2, 10), skin)
		band(ctx, 0, -0.2, d * 0.99, 0.6, shade(skin, 0.6))
		band(ctx, 0, -7.4, d * 0.5, 0.6, shade(skin, 0.75))
	} },

	// airframes: what's built once the junk runs out
	{
		id: 'aluminium', name: 'Aluminium tube', slot: 'tank', family: 'structure', h: 22, skin: C.aluminium,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 22, C.aluminium)
			for (const y of [0.6, 11, 21.4]) for (let x = -0.38; x <= 0.39; x += 0.19) line(ctx, [[x * d, -y], [x * d + 0.05, -y]], C.dark, 0.35)
		},
	},
	// engines: what they look like follows how they work
	{
		id: 'solid-nozzle', name: 'Solid nozzle', slot: 'engine', family: 'solid', h: 3,
		draw: (ctx, d) => {
			cylinder(ctx, 0, -2.3, d * 0.8, 0.7, C.steel)
			solid(ctx, [[-d * 0.2, -2.4], [d * 0.2, -2.4], [d * 0.36, 0], [-d * 0.36, 0]], C.dark)
		},
	},
	{
		id: 'nuclear-bell', name: 'Nuclear thermal engine', slot: 'engine', family: 'nuclear', h: 9,
		draw: (ctx, d) => {
			cylinder(ctx, 0, -5.5, d * 0.5, 3.5, C.reactor)
			band(ctx, 0, -7, d * 0.52, 0.6, C.hazard)
			solid(ctx, bell(0, d * 0.12, d * 0.34, 5.5), C.steel)
		},
	},

	// fins
	{
		id: 'fins', name: 'Fins', slot: 'fins', family: 'structure', h: 8,
		draw: (ctx, d) => {
			for (const s of [-1, 1]) flat(ctx, [[s * d / 2, -8], [s * d * 0.95, -1], [s * d * 0.95, 0], [s * d / 2, 0]], C.dark, 1.3)
		},
	},
]

export const part = (id: string) => {
	const found = parts.find(p => p.id === id)
	if (!found) throw new Error(`rocket: no part "${id}"`)
	return found
}
