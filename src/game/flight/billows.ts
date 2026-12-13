// The smoke a launch throws up: big puffs rolling out across the ground at ignition, fed by the
// exhaust while the rocket's still low, each growing and thinning as it drifts. What's drawn is a
// puff's size and how thick it still is, in steps, so each step is a sprite baked once.
import { Random } from '../../world/random'
import type { Puff } from '../../world/play'

type Billow = { x: number, y: number, vx: number, vy: number, r: number, grow: number, age: number, life: number }

const LOW = 30       // m above the deck the exhaust still throws smoke up off the ground
const RATE = 14      // puffs a second while it does
const ROOM = 160
const STEPS = 4      // how thick a puff can be drawn: 4 down to 1

export function Billows(opts: { seed: number, deck: number }) {
	const random = Random(opts.seed + 9)
	const list: Billow[] = []
	let owed = 0

	const add = (b: Omit<Billow, 'age'>) => {
		if (list.length < ROOM) list.push({ ...b, age: 0 })
	}

	return {
		// the first roll of smoke out from under the rocket, both ways along the deck
		ignite() {
			for (let i = 0; i < 26; i++) {
				const side = i % 2 ? 1 : -1
				add({ x: side * random.range(0, 4), y: opts.deck + random.range(0, 2), vx: side * random.range(3, 16), vy: random.range(0.2, 2.5), r: random.range(1.5, 3), grow: random.range(1.4, 3), life: random.range(2.5, 4.5) })
			}
		},
		// nozzle: where the exhaust leaves, while it's burning; it throws smoke up only near the ground
		step(dt: number, nozzle: { x: number, y: number } | null) {
			if (nozzle && nozzle.y < opts.deck + LOW) {
				owed += RATE * dt * (1 - (nozzle.y - opts.deck) / LOW)
				while (owed >= 1) {
					owed -= 1
					const side = random.next() < 0.5 ? -1 : 1
					add({ x: nozzle.x + side * random.range(0, 3), y: opts.deck + random.range(0, 1.5), vx: side * random.range(4, 14), vy: random.range(0.5, 3), r: random.range(1.5, 2.5), grow: random.range(1, 2.4), life: random.range(2, 3.5) })
				}
			}
			for (const b of list) {
				b.age += dt
				b.vx -= b.vx * 0.6 * dt
				b.vy -= b.vy * 0.3 * dt
				b.x += b.vx * dt
				b.y += b.vy * dt
			}
			for (let i = list.length - 1; i >= 0; i--) if (list[i].age >= list[i].life) list.splice(i, 1)
		},
		puffs(): Puff[] {
			return list.map(b => {
				const k = b.age / b.life
				return {
					x: b.x, y: b.y,
					r: Math.round(b.r + b.grow * b.age),
					thick: Math.max(1, Math.ceil((1 - k * k) * STEPS)),
					hot: b.age < 0.35,
				}
			})
		},
	}
}
