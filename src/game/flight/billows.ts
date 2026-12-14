// The cloud a launch throws up: big puffs rolling out across the deck at ignition, fed by the exhaust
// while the rocket's still low, each growing and thinning as it drifts. What it's made of is the pad's
// (a dirt pad's dust, the steam off a concrete pad's water) with the exhaust's smoke through it, and a
// bigger engine throws up more of it, further. Its underside glows in the flame's colour while it's
// fresh. What's drawn is a puff's size, how thick it still is and how hot, in steps, so each step is a
// sprite baked once.
import { Random } from '../../world/random'
import type { Puff } from '../../world/play'
import type { Rgb } from '../../world/picture'

type Billow = { x: number, y: number, vx: number, vy: number, r: number, grow: number, age: number, life: number, smoke: Rgb, fire: Rgb }

const LOW = 30       // m above the deck the exhaust still throws smoke up off the ground
const RATE = 14      // puffs a second while it does, from an engine of HEFT
const HEFT = 8000    // N: an engine this strong throws a cloud of the size as drawn
const ROOM = 220
const STEPS = 4      // how thick a puff can be drawn: 4 down to 1

// what's burning near the ground: where its exhaust leaves, how hard it pushes, and its colours
export type Source = { x: number, y: number, thrust: number, smoke: Rgb, fire: Rgb }

// thrown: what the pad throws up, dust or steam
export function Billows(opts: { seed: number, deck: number, thrown: Rgb }) {
	const random = Random(opts.seed + 9)
	const list: Billow[] = []
	let owed = 0

	const add = (b: Omit<Billow, 'age'>) => {
		if (list.length < ROOM) list.push({ ...b, age: 0 })
	}
	// the cloud's colour: the pad's, with the exhaust's smoke through it
	const tint = (s: Source): Rgb => mixed(opts.thrown, s.smoke, 0.4)
	const heft = (s: Source) => Math.min(2.4, Math.max(0.6, Math.sqrt(s.thrust / HEFT)))

	return {
		// the first roll of smoke out from under the rocket, both ways along the deck
		ignite(s: Source) {
			const k = heft(s)
			for (let i = 0; i < Math.round(26 * k); i++) {
				const side = i % 2 ? 1 : -1
				add({ x: side * random.range(0, 4), y: opts.deck + random.range(0, 2), vx: side * random.range(3, 16) * k, vy: random.range(0.2, 2.5), r: random.range(1.5, 3) * k, grow: random.range(1.4, 3) * k, life: random.range(2.5, 4.5) * Math.sqrt(k), smoke: tint(s), fire: s.fire })
			}
		},
		// what's burning, while it is; it throws smoke up only near the ground
		step(dt: number, s: Source | null) {
			if (s && s.y < opts.deck + LOW) {
				const k = heft(s)
				owed += RATE * k * dt * (1 - (s.y - opts.deck) / LOW)
				while (owed >= 1) {
					owed -= 1
					const side = random.next() < 0.5 ? -1 : 1
					add({ x: s.x + side * random.range(0, 3), y: opts.deck + random.range(0, 1.5), vx: side * random.range(4, 14) * k, vy: random.range(0.5, 3), r: random.range(1.5, 2.5) * k, grow: random.range(1, 2.4) * k, life: random.range(2, 3.5) * Math.sqrt(k), smoke: tint(s), fire: s.fire })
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
					heat: b.age < 0.2 ? 2 : b.age < 0.6 ? 1 : 0,
					smoke: b.smoke, fire: b.fire,
				}
			})
		},
	}
}

const mixed = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
