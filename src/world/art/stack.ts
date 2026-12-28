// The Stack's parts: tall, and drawn a stage at a time, each stage shorter than the one under it. The
// Two-step is two bare-metal tubes; the Heavy a white core between two great solids; the Moonshot
// white and black in quarters, narrowing twice on its way up to a capsule under its escape tower.
import { C } from './palette'
import { band, cylinder, flat, light, line, shade, solid } from './paint'
import { bell, ogive, type Part } from './part'
import type { Rgb } from '../levels'

const BARE: Rgb = [0.74, 0.77, 0.83]
const CREAM: Rgb = [0.93, 0.92, 0.88]
const BLUE: Rgb = [0.28, 0.42, 0.78]
const INK: Rgb = [0.12, 0.13, 0.16]
const COPPER: Rgb = [0.78, 0.45, 0.24]
const VIOLET: Rgb = [0.6, 0.5, 0.95]

// a Two-step's stage: bare ribbed metal, dark at the ends, its raceway up the side
const titan = (stage: number, h: number): Part => ({
	id: `titan-${stage}`, name: `Stretched skin, stage ${stage}`, slot: 'tank', family: 'structure', h: h, d: 7, skin: BARE,
	draw: (ctx, d) => {
		cylinder(ctx, 0, 0, d, h, BARE)
		for (let y = 2; y < h - 1; y += 1.8) band(ctx, 0, -y, d, 0.55, shade(BARE, 0.84))
		band(ctx, 0, 0, d, 1.2, INK)
		band(ctx, 0, -h + 1.2, d, 1.2, INK)
		band(ctx, 0, -h * 0.55, d, 1.4, stage === 1 ? VIOLET : INK)
		line(ctx, [[d * 0.26, -1.2], [d * 0.26, -h + 1.4]], C.dark, 0.5)
		if (stage === 1) for (const y of [7, 9.2, 11.4]) flat(ctx, [[-d * 0.2, -y], [-d * 0.02, -y], [-d * 0.02, -y - 1.4], [-d * 0.2, -y - 1.4]], INK)
	},
})

// the Heavy's core and its small upper stages: white, frosted, a blue line round it
const core = (stage: number, h: number): Part => ({
	id: `core-${stage}`, name: `Cryogenic core, stage ${stage}`, slot: 'tank', family: 'hydrolox', h: h, d: 8.4, skin: CREAM,
	draw: (ctx, d) => {
		cylinder(ctx, 0, 0, d, h, CREAM)
		for (let y = 3; y < h - 2; y += 4.4) band(ctx, 0, -y, d, 0.5, shade(CREAM, 0.82))
		band(ctx, 0, 0, d, 1.6, shade(CREAM, 0.6))
		band(ctx, 0, -h + 2.6, d, 0.8, BLUE)
		if (stage > 1) return
		// frost lying on the cold half of the tank, and its lettering, too far off to read
		band(ctx, 0, -h * 0.62, d, 1.8, [0.8, 0.9, 1])
		for (let i = 0; i < 4; i++) flat(ctx, [[-d * 0.12, -10 - i * 2.4], [d * 0.08, -10 - i * 2.4], [d * 0.08, -11.6 - i * 2.4], [-d * 0.12, -11.6 - i * 2.4]], BLUE)
		line(ctx, [[d * 0.28, -2], [d * 0.28, -h + 4]], C.steel, 0.5)
	},
})

export const stacks: Part[] = [
	titan(1, 25),
	titan(2, 13),
	titan(3, 8),
	{
		id: 'kerosene-bell', name: 'Kerosene engine', slot: 'engine', family: 'kerosene', h: 4.6,
		draw: (ctx, d) => {
			flat(ctx, [[-d * 0.36, -4.6], [d * 0.36, -4.6], [d * 0.26, -3.6], [-d * 0.26, -3.6]], C.dark)
			for (const s of [-1, 1]) solid(ctx, bell(s * d * 0.23, d * 0.08, d * 0.19, 3.9), C.steel)
			line(ctx, [[-d * 0.23, -4], [d * 0.23, -4]], COPPER, 0.6)
			for (const s of [-1, 1]) band(ctx, s * d * 0.23, -1.1, d * 0.32, 0.45, shade(C.steel, 0.65))
		},
	},
	{
		id: 'stubs', name: 'Stub fins', slot: 'fins', family: 'structure', h: 6,
		draw: (ctx, d) => {
			for (const s of [-1, 1]) {
				flat(ctx, [[s * d / 2, -6], [s * d * 0.78, -2.6], [s * d * 0.78, 0.8], [s * d / 2, 0]], C.hull, s < 0 ? 0.95 : 0.55)
				flat(ctx, [[s * d * 0.64, -4.3], [s * d * 0.78, -2.6], [s * d * 0.78, 0.8], [s * d * 0.64, 0.4]], INK, s < 0 ? 1.6 : 1)
			}
		},
	},
	{
		id: 'fairing', name: 'Payload fairing', slot: 'nose', family: 'structure', h: 15,
		draw: (ctx, d, _t, skin) => {
			solid(ctx, [[-d / 2, 0], [-d * 0.6, -2.4], [-d * 0.6, -7], ...ogive(d * 0.6, 8).map(([x, y]): [number, number] => [x, y - 7]), [d * 0.6, -7], [d * 0.6, -2.4], [d / 2, 0]], skin)
			line(ctx, [[0, -1], [0, -14.4]], skin, 0.4, 0.6)
			band(ctx, 0, -2.6, d * 1.19, 0.7, BLUE)
			band(ctx, 0, -6.4, d * 1.19, 0.5, shade(skin, 0.7))
		},
	},

	// the Heavy
	core(1, 35),
	core(2, 9),
	{
		id: 'cryo-bell', name: 'Core engine', slot: 'engine', family: 'hydrolox', h: 5.4,
		draw: (ctx, d) => {
			solid(ctx, [[-d * 0.42, -5.4], [d * 0.42, -5.4], [d * 0.22, -3.8], [-d * 0.22, -3.8]], C.dark)
			for (const s of [-1, 1]) line(ctx, [[s * d * 0.3, -5], [s * d * 0.14, -3.4]], COPPER, 0.6)
			solid(ctx, bell(0, d * 0.1, d * 0.3, 4.3), C.tin)
			for (const y of [1, 2.1]) band(ctx, 0, -y, d * (0.56 - y * 0.06), 0.45, shade(C.steel, 0.75))
		},
	},
	{
		id: 'great-solid', name: 'Great solid', slot: 'booster', family: 'solid', h: 42, d: 5.4,
		draw: (ctx, d) => {
			// segments pinned together, a flared skirt, a slanted cap leaning in to the core
			cylinder(ctx, 0, -3, d, 33, CREAM)
			for (const y of [4, 11.4, 18.8, 26.2, 33.6]) band(ctx, 0, -y, d * 1.05, 0.8, shade(CREAM, 0.55))
			solid(ctx, [[-d * 0.62, -1.4], [d * 0.62, -1.4], [d * 0.5, -4], [-d * 0.5, -4]], C.dark)
			solid(ctx, ogive(d / 2, 6.4).map(([x, y]): [number, number] => [x, y - 35.6]), CREAM)
			band(ctx, 0, -35.6, d, 0.7, BLUE)
			band(ctx, 0, -14.4, d, 1.6, BLUE)
			solid(ctx, bell(0, d * 0.2, d * 0.42, 1.8), C.dark)
		},
	},

	// the Moonshot
	{
		id: 'moon-1', name: 'First stage', slot: 'tank', family: 'kerosene', h: 27, d: 11, skin: C.hull,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 27, C.hull)
			// the roll pattern, black quarters, so the cameras below can see it turn; and the ribbed middle
			for (const [y, h, s] of [[0, 6.5, 0], [19.5, 5, 0], [0, 6.5, 1]]) {
				const x = s ? 0.24 : -0.26
				cylinderPart(ctx, x * d, s ? d / 2 : 0.02 * d, y, h)
			}
			for (let y = 8; y < 12; y += 1.2) band(ctx, 0, -y, d, 0.55, shade(C.hull, 0.8))
			band(ctx, 0, -18.4, d, 0.8, shade(C.hull, 0.66))
			for (let i = 0; i < 3; i++) flat(ctx, [[-d * 0.3, -13.2 - i * 1.6], [-d * 0.17, -13.2 - i * 1.6], [-d * 0.17, -14.2 - i * 1.6], [-d * 0.3, -14.2 - i * 1.6]], C.can, 0.95)
			band(ctx, 0, -26.2, d, 0.8, INK)
			line(ctx, [[d * 0.33, -7], [d * 0.33, -25]], C.steel, 0.5)
		},
	},
	{
		id: 'moon-2', name: 'Second stage', slot: 'tank', family: 'hydrolox', h: 16, d: 11, top: 7.4, skin: C.hull,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 13, C.hull)
			solid(ctx, [[-d / 2, -13], [d / 2, -13], [3.7, -16], [-3.7, -16]], C.hull)
			for (let y = 0.8; y < 3; y += 1.1) band(ctx, 0, -y, d, 0.5, shade(C.hull, 0.78))
			cylinderPart(ctx, -d * 0.26, d * 0.02, 8.6, 4.4)
			cylinderPart(ctx, d * 0.24, d / 2, 8.6, 4.4)
			flat(ctx, [[-d * 0.12, -4.4], [d * 0.08, -4.4], [d * 0.08, -6.8], [-d * 0.12, -6.8]], BLUE)
			line(ctx, [[-d * 0.12, -5], [d * 0.08, -5]], C.can, 0.5)
		},
	},
	{
		id: 'moon-3', name: 'Third stage', slot: 'tank', family: 'hydrolox', h: 14, d: 7.4, top: 4.4, skin: C.hull,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 9, C.hull)
			cylinderPart(ctx, -d * 0.28, d * 0.06, 1, 4)
			// the ring of instruments, and the lander's garage tapering to the capsule's service module
			band(ctx, 0, -8, d, 1, C.gold)
			solid(ctx, [[-d / 2, -9], [d / 2, -9], [2.2, -14], [-2.2, -14]], shade(C.hull, 0.95))
			line(ctx, [[-0.6, -9.6], [-0.4, -13.6]], C.steel, 0.4)
		},
	},
	{
		id: 'great-five', name: 'Five great engines', slot: 'engine', family: 'kerosene', h: 6,
		draw: (ctx, d) => {
			cylinder(ctx, 0, -4.8, d, 1.2, INK)
			// two outer pairs under their fairings, and one in the middle
			for (const s of [-1, 1]) {
				solid(ctx, [[s * d * 0.26, -6], [s * d * 0.56, -3.4], [s * d * 0.56, -2.6], [s * d * 0.22, -2.6]], C.hull)
				solid(ctx, bell(s * d * 0.36, d * 0.06, d * 0.15, 4.6), C.steel)
			}
			solid(ctx, bell(0, d * 0.07, d * 0.16, 5), C.tin)
			for (const x of [-0.36, 0, 0.36]) band(ctx, x * d, -1.2, d * 0.26, 0.6, shade(C.steel, 0.6))
		},
	},
	{
		id: 'upper-five', name: 'Five upper engines', slot: 'engine', family: 'hydrolox', h: 4,
		draw: (ctx, d) => {
			cylinder(ctx, 0, -3.2, d * 0.9, 0.8, C.dark)
			for (const x of [-0.3, 0.3, 0]) solid(ctx, bell(x * d, d * 0.04, d * 0.11, 3.4), C.steel)
		},
	},
	{
		id: 'upper-one', name: 'Upper engine', slot: 'engine', family: 'hydrolox', h: 4,
		draw: (ctx, d) => {
			flat(ctx, [[-d * 0.3, -4], [d * 0.3, -4], [d * 0.12, -3], [-d * 0.12, -3]], C.dark)
			solid(ctx, bell(0, d * 0.09, d * 0.26, 3.4), C.steel)
		},
	},
	{
		id: 'escape', name: 'Escape tower', slot: 'nose', family: 'structure', h: 16,
		draw: (ctx, d) => {
			// the capsule's cone, dark, a window lit; the lattice, and the little rocket on top
			solid(ctx, [[-d / 2, 0], [-d * 0.16, -5], [d * 0.16, -5], [d / 2, 0]], [0.62, 0.65, 0.72])
			band(ctx, 0, 0, d, 0.7, C.dark)
			light(ctx, -0.3, -2.6, 0.7, C.lamp, 0.7)
			for (const s of [-1, 1]) line(ctx, [[s * 0.9, -4.8], [s * 0.4, -9.4]], C.can, 0.5)
			line(ctx, [[-0.7, -6.2], [0.6, -7.8]], C.can, 0.4)
			cylinder(ctx, 0, -9.2, 1.4, 4.4, C.hull)
			solid(ctx, [[-1, -9], [1, -9], [0.6, -10], [-0.6, -10]], C.dark)
			solid(ctx, [[-0.7, -13.4], [0, -16], [0.7, -13.4]], C.can)
		},
	},
]

// a black quarter of the roll pattern: between two edges, with a little of the light left on it
function cylinderPart(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, h: number) {
	flat(ctx, [[x0, -y], [x1, -y], [x1, -y - h], [x0, -y - h]], INK, x0 < 0 ? 1.5 : 0.9)
}
