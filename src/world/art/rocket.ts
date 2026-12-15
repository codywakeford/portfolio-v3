// The rocket's parts. Each draws itself from y = 0 up to -h at a given diameter, so a rocket is a
// stack of them (build.ts). A part's look comes from its family, the way its engine works.
import { C } from './palette'
import { band, cylinder, flat, line, solid } from './paint'
import { deep } from './deep'
import { second } from './second'
import { bell, ogive, type Family, type Part, type Slot } from './part'
import { junk } from './junk'
import { boosters } from './boosters'
import { sounding } from './sounding'

export type { Family, Part, Slot }

export const parts: Part[] = [
	...junk,
	...boosters,
	...sounding,
	...deep,
	...second,
	// noses
	{ id: 'cone', name: 'Cone', slot: 'nose', family: 'structure', h: 8, draw: (ctx, d) => solid(ctx, [[-d / 2, 0], [0, -8], [d / 2, 0]], C.hull) },
	{ id: 'ogive', name: 'Ogive', slot: 'nose', family: 'structure', h: 10, draw: (ctx, d) => solid(ctx, ogive(d / 2, 10), C.hull) },
	{
		id: 'capsule', name: 'Capsule and escape tower', slot: 'nose', family: 'structure', h: 14,
		draw: (ctx, d) => {
			solid(ctx, [[-d / 2, 0], [-d * 0.32, -4.5], [d * 0.32, -4.5], [d / 2, 0]], C.dark)
			line(ctx, [[0, -4.5], [0, -12]], C.steel, 0.5)
			line(ctx, [[-0.8, -5], [0, -8], [0.8, -5]], C.steel, 0.3)
			solid(ctx, [[-0.7, -11.5], [0, -14], [0.7, -11.5]], C.can)
		},
	},
	{
		id: 'fairing', name: 'Payload fairing', slot: 'nose', family: 'structure', h: 12,
		draw: (ctx, d) => solid(ctx, [[-d / 2, 0], [-d * 0.62, -3], ...ogive(d * 0.62, 9).map(([x, y]) => [x, y - 3] as [number, number]), [d * 0.62, -3], [d / 2, 0]], C.hull),
	},

	// airframes: what's built once the junk runs out
	{
		id: 'aluminium', name: 'Aluminium tube', slot: 'tank', family: 'structure', h: 22,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 22, C.aluminium)
			for (const y of [0.6, 11, 21.4]) for (let x = -0.38; x <= 0.39; x += 0.19) line(ctx, [[x * d, -y], [x * d + 0.05, -y]], C.dark, 0.35)
		},
	},
	{
		id: 'steel', name: 'Welded steel', slot: 'tank', family: 'structure', h: 24,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 24, C.steel)
			for (const y of [6, 12, 18]) band(ctx, 0, -y, d, 0.4, C.dark)
			band(ctx, 0, -9, d, 1.6, C.black)
		},
	},
	{
		id: 'carbon', name: 'Carbon composite', slot: 'tank', family: 'structure', h: 26,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 26, C.carbon)
			for (let y = 0; y < 26; y += 2) line(ctx, [[-d / 2, -y], [d / 2, -y - 2]], C.carbon, 0.2, 1.8)
			band(ctx, 0, -20, d, 1.2, C.accent)
		},
	},

	// tanks: their skin says what's inside
	{
		id: 'solid', name: 'Solid motor casing', slot: 'tank', family: 'solid', h: 20,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 20, C.solid)
			for (let y = 4; y < 20; y += 4) band(ctx, 0, -y + 0.4, d * 1.02, 0.8, C.dark)
		},
	},
	{
		id: 'kerosene', name: 'Kerosene and oxygen tank', slot: 'tank', family: 'kerosene', h: 22,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 22, C.hull)
			band(ctx, 0, -7, d, 1.6, C.black)
			band(ctx, 0, -16, d, 1.6, C.black)
			flat(ctx, [[-d * 0.12, -9], [d * 0.12, -9], [d * 0.12, -14], [-d * 0.12, -14]], C.accent, 0.8)
		},
	},
	{
		id: 'hydrolox', name: 'Hydrogen tank, foam-clad', slot: 'tank', family: 'hydrolox', h: 26,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 26, C.foam)
			for (let y = 3; y < 26; y += 5.5) band(ctx, 0, -y, d, 0.35, C.foam)
		},
	},
	{
		id: 'reactor', name: 'Hydrogen tank and reactor', slot: 'tank', family: 'nuclear', h: 24,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 24, C.reactor)
			band(ctx, 0, -2, d, 2.4, C.hazard)
			for (let x = -d * 0.3; x <= d * 0.31; x += d * 0.3) line(ctx, [[x, -2.2], [x + 0.5, -1.2]], C.black, 0.35)
		},
	},
	{
		id: 'xenon', name: 'Xenon tank and solar wings', slot: 'tank', family: 'ion', h: 14,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d * 0.8, 14, C.steel)
			for (const side of [-1, 1]) {
				line(ctx, [[side * d * 0.4, -8], [side * d * 0.9, -8]], C.steel, 0.3)
				flat(ctx, [[side * d * 0.9, -4], [side * d * 2.4, -4], [side * d * 2.4, -12], [side * d * 0.9, -12]], C.panel, 0.9)
				for (let x = 1.2; x < 2.4; x += 0.3) line(ctx, [[side * d * x, -4], [side * d * x, -12]], C.black, 0.12)
			}
		},
	},

	// engines: what they look like follows how they work
	{
		id: 'solid-nozzle', name: 'Solid nozzle', slot: 'engine', family: 'solid', h: 3,
		draw: (ctx, d) => solid(ctx, [[-d * 0.22, -3], [d * 0.22, -3], [d * 0.36, 0], [-d * 0.36, 0]], C.dark),
	},
	{
		id: 'kerosene-bell', name: 'Kerosene engine', slot: 'engine', family: 'kerosene', h: 4,
		draw: (ctx, d) => {
			for (const x of [-d * 0.26, d * 0.26]) solid(ctx, bell(x, d * 0.1, d * 0.2, 4), C.steel)
			solid(ctx, bell(0, d * 0.12, d * 0.24, 4.4), C.steel)
		},
	},
	{
		id: 'hydrolox-bell', name: 'Hydrogen engine', slot: 'engine', family: 'hydrolox', h: 6,
		draw: (ctx, d) => {
			flat(ctx, [[-d * 0.2, -6], [d * 0.2, -6], [d * 0.14, -4.5], [-d * 0.14, -4.5]], C.dark)
			solid(ctx, bell(0, d * 0.14, d * 0.42, 4.5), C.steel)
		},
	},
	{
		id: 'scramjet', name: 'Scramjet', slot: 'engine', family: 'air', h: 7,
		draw: (ctx, d) => {
			solid(ctx, [[-d / 2, -7], [d / 2, -7], [d * 0.62, -4], [d * 0.62, 0], [-d * 0.62, 0], [-d * 0.62, -4]], C.dark)
			flat(ctx, [[-d * 0.5, -3.6], [d * 0.5, -3.6], [d * 0.4, -2.6], [-d * 0.4, -2.6]], C.black)
			line(ctx, [[-d * 0.62, -4], [d * 0.62, -4]], C.steel, 0.3)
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
	{
		id: 'ion-grid', name: 'Ion thruster', slot: 'engine', family: 'ion', h: 3,
		draw: (ctx, d, t) => {
			cylinder(ctx, 0, -1.2, d * 0.6, 1.8, C.steel)
			flat(ctx, [[-d * 0.3, -1.2], [d * 0.3, -1.2], [d * 0.3, 0], [-d * 0.3, 0]], C.ion, 0.6 + 0.2 * Math.sin(t * 3))
		},
	},

	// fins
	{
		id: 'fins', name: 'Fins', slot: 'fins', family: 'structure', h: 8,
		draw: (ctx, d) => {
			for (const s of [-1, 1]) flat(ctx, [[s * d / 2, -8], [s * d * 0.95, -1], [s * d * 0.95, 0], [s * d / 2, 0]], C.dark, 1.3)
		},
	},
	{
		id: 'grid-fins', name: 'Grid fins', slot: 'fins', family: 'structure', h: 3,
		draw: (ctx, d) => {
			for (const s of [-1, 1]) {
				const x0 = s * d / 2
				const x1 = s * d * 0.85
				flat(ctx, [[x0, -3], [x1, -3], [x1, 0], [x0, 0]], C.steel, 0.5)
				for (let i = 1; i < 4; i++) line(ctx, [[x0, -i * 0.75], [x1, -i * 0.75]], C.steel, 0.12, 1.2)
			}
		},
	},
]

export const part = (id: string) => {
	const found = parts.find(p => p.id === id)
	if (!found) throw new Error(`rocket: no part "${id}"`)
	return found
}
