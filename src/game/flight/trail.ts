// The smoke a climbing rocket leaves behind it: a puff every few metres it's flown, as thick as what it
// burns is dirty, swelling and thinning until the sky's clear again. There's none past the air. Kept
// apart from the exhaust's own dots, which die within a second of the nozzle.
import { Random } from '../../world/random'
import type { Exhaust } from '../exhaust'
import type { Nozzle } from './plume'
import { EXHAUST } from '../exhaust'
import type { Puff } from '../../world/play'
import type { Rgb } from '../../world/picture'

const EVERY = 3.4    // m flown between puffs
const LIFE = 2.6     // s
const ROOM = 110
// how thick each leaves it, 0 to 3: solids and kerosene are filthy, the rest burn clean
const DIRTY: Partial<Record<Exhaust, number>> = { sugar: 2, powder: 2, perchlorate: 3, kerosene: 2, hypergolic: 2, alcohol: 1, methane: 1 }

type Wisp = { x: number, y: number, vx: number, vy: number, r: number, age: number, thick: number, smoke: Rgb, fire: Rgb }

export function Trail(opts: { seed: number }) {
	const random = Random(opts.seed + 77)
	const list: Wisp[] = []
	let flown = 0
	return {
		// moved: drawn metres the rocket's gone this step; air: 1 at the ground to 0 where nothing hangs
		step(dt: number, nozzles: Nozzle[], moved: number, air: number) {
			for (const w of list) {
				w.age += dt
				w.x += w.vx * dt
				w.y += w.vy * dt
			}
			while (list.length && (list[0].age >= LIFE || list.length > ROOM)) list.shift()
			const n = nozzles.find(n => n.exhaust !== 'gas' && n.power > 0)
			const thick = n ? (DIRTY[n.exhaust] ?? 0) * air : 0
			if (!n || thick < 0.5) return
			flown += moved
			if (flown < EVERY) return
			flown = 0
			// behind the flame, not in it
			const back = n.d * 2.2
			list.push({
				x: n.x - Math.sin(n.angle) * back + random.range(-0.8, 0.8), y: n.y - Math.cos(n.angle) * back,
				vx: random.range(-1.2, 1.2), vy: random.range(-1, 0.6), r: n.d * random.range(0.2, 0.32), age: 0,
				thick: Math.min(3, Math.ceil(thick)), smoke: EXHAUST[n.exhaust].smoke, fire: EXHAUST[n.exhaust].flame.color,
			})
		},
		puffs: (): Puff[] => list.map(w => {
			const k = w.age / LIFE
			return { x: w.x, y: w.y, r: Math.max(1, Math.round(w.r * (1 + k * 1.6))), thick: Math.max(1, Math.ceil(w.thick * (1 - k))), heat: w.age < 0.12 ? 1 : 0, smoke: w.smoke, fire: w.fire }
		}),
	}
}

export type Trail = ReturnType<typeof Trail>
