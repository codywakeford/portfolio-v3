// The junk the game starts with, and what a backyard builder upgrades it to: a barrel on a can of
// fuel with holes punched in it, a bucket on top, planks nailed on for fins.
import { C } from './palette'
import { band, cylinder, flat, line, rgb, solid } from './paint'
import { bell, type Part } from './part'

export const junk: Part[] = [
	{
		id: 'barrel', name: 'Wooden barrel', slot: 'tank', family: 'structure', h: 9, d: 7,
		draw: (ctx, d) => {
			// bellied staves, bound by iron hoops
			const w = (y: number) => d * (0.88 + 0.12 * Math.sin(Math.PI * y / 9))
			const side = (s: number) => Array.from({ length: 10 }, (_, i) => [s * w(i) / 2, -i] as [number, number])
			solid(ctx, [...side(-1), [-w(9) / 2, -9], [w(9) / 2, -9], ...side(1).reverse()], C.oak, [-d / 2, d / 2])
			for (const f of [-0.3, -0.1, 0.1, 0.3]) line(ctx, Array.from({ length: 10 }, (_, i) => [f * w(i), -i] as [number, number]), C.oak, 0.14, 0.55)
			for (const y of [0.9, 2.9, 6.1, 8.1]) band(ctx, 0, -y + 0.3, w(y) * 1.02, 0.6, C.hoop)
		},
	},
	{
		id: 'drum', name: 'Oil drum', slot: 'tank', family: 'structure', h: 10, d: 6,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 10, C.drum)
			// the rolling hoops, and the rims
			for (const y of [3.3, 6.7]) band(ctx, 0, -y + 0.3, d * 1.04, 0.6, C.drum)
			for (const y of [0, 9.6]) band(ctx, 0, -y, d * 1.05, 0.4, C.steel)
			flat(ctx, [[-d * 0.12, -4.4], [d * 0.22, -4.4], [d * 0.22, -5.6], [-d * 0.12, -5.6]], C.enamel, 0.9)
		},
	},
	{
		id: 'boiler', name: 'Water tank', slot: 'tank', family: 'structure', h: 14, d: 5.5,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 12.5, C.enamel)
			// a domed top with its pipes, and the maker's plate
			const dome = Array.from({ length: 9 }, (_, i) => {
				const a = Math.PI * i / 8
				return [-Math.cos(a) * d / 2, -12.5 - Math.sin(a) * 1.5] as [number, number]
			})
			solid(ctx, dome, C.enamel)
			for (const x of [-d * 0.18, d * 0.18]) line(ctx, [[x, -13.6], [x, -14.2]], C.steel, 0.35)
			flat(ctx, [[-d * 0.2, -6], [d * 0.14, -6], [d * 0.14, -7.6], [-d * 0.2, -7.6]], C.steel, 0.9)
			band(ctx, 0, -0.4, d * 1.02, 0.8, C.steel)
		},
	},
	{
		id: 'holey-can', name: 'Holey can', slot: 'engine', family: 'solid', h: 2.6,
		draw: (ctx, d) => {
			// a fuel can hung under the tank, holes punched in its bottom
			cylinder(ctx, 0, 0, d * 0.5, 2.6, C.tin)
			band(ctx, 0, -2.2, d * 0.52, 0.4, C.tin)
			ctx.fillStyle = rgb(C.black)
			for (const y of [0.6, 1.4]) for (let x = -0.16; x <= 0.17; x += 0.11) ctx.fillRect(x * d - 0.2, -y - 0.2, 0.4, 0.4)
		},
	},
	{
		id: 'bell', name: 'Bell nozzle', slot: 'engine', family: 'solid', h: 3.2,
		draw: (ctx, d) => {
			band(ctx, 0, -2.8, d * 0.4, 0.4, C.steel)
			solid(ctx, bell(0, d * 0.13, d * 0.3, 2.8), C.dark)
			for (const x of [-0.14, 0, 0.14]) flat(ctx, [[x * d - 0.15, -3], [x * d + 0.15, -3], [x * d + 0.15, -2.7], [x * d - 0.15, -2.7]], C.steel, 1.2)
		},
	},
	{
		id: 'bucket', name: 'Bucket', slot: 'nose', family: 'structure', h: 4,
		draw: (ctx, d) => {
			// upside down: the open end on the tank, the bottom to the sky
			solid(ctx, [[-d * 0.5, 0], [-d * 0.38, -4], [d * 0.38, -4], [d * 0.5, 0]], C.tin)
			band(ctx, 0, -0.2, d * 1.02, 0.5, C.tin)
			band(ctx, 0, -2.2, d * 0.9, 0.3, C.tin)
			for (const s of [-1, 1]) line(ctx, [[s * d * 0.47, -0.9], [s * d * 0.56, -1.3], [s * d * 0.53, -2.2]], C.steel, 0.2)
		},
	},
	{
		id: 'traffic-cone', name: 'Traffic cone', slot: 'nose', family: 'structure', h: 7,
		draw: (ctx, d) => {
			flat(ctx, [[-d * 0.55, 0], [d * 0.55, 0], [d * 0.55, -0.6], [-d * 0.55, -0.6]], C.traffic, 0.7)
			const w = (y: number) => d * (0.42 - 0.34 * (y - 0.6) / 6.4)
			solid(ctx, [[-w(0.6), -0.6], [-w(7), -7], [w(7), -7], [w(0.6), -0.6]], C.traffic)
			for (const [lo, hi] of [[2.2, 3.2], [4.3, 5.1]]) solid(ctx, [[-w(lo), -lo], [-w(hi), -hi], [w(hi), -hi], [w(lo), -lo]], C.enamel)
		},
	},
	{
		id: 'planks', name: 'Nailed planks', slot: 'fins', family: 'structure', h: 6,
		draw: (ctx, d) => {
			for (const s of [-1, 1]) {
				flat(ctx, [[s * d / 2, -6], [s * d * 0.95, -1.8], [s * d * 0.95, 0], [s * d / 2, 0]], C.plywood)
				// two boards, their grain, and the nails
				line(ctx, [[s * d * 0.5, -3], [s * d * 0.95, -0.9]], C.plywood, 0.15, 0.6)
				line(ctx, [[s * d * 0.62, -4.2], [s * d * 0.9, -2.2]], C.plywood, 0.1, 0.8)
				for (const y of [-1, -4.5]) flat(ctx, [[s * d * 0.53 - 0.15, y - 0.15], [s * d * 0.53 + 0.15, y - 0.15], [s * d * 0.53 + 0.15, y + 0.15], [s * d * 0.53 - 0.15, y + 0.15]], C.steel, 1.3)
			}
		},
	},
]
