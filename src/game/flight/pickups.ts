// What's waiting in the sky: coins in shapes (a row, a column, a ring, a diagonal, an arrow) and
// the odd fuel can, each group placed clear of the others, up the way a rocket might go.
import { Random } from '../../world/random'

export type Pickup = { x: number, y: number, kind: 'coin' | 'fuel', phase: number, taken: boolean }

const STEP = 6       // m between coins in a shape
const GAP = 10       // m kept clear between groups
const FUEL = 0.18    // the share of groups that are a fuel can
const CLEAR = 110    // m above the deck kept empty: the tower's 72 m and room to get going
const RIPPLE = 0.12  // s each coin in a group spins behind the one before

// each shape as offsets from its middle, in coin steps
const SHAPES: [number, number][][] = [
	[[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0]],
	[[0, -2], [0, -1], [0, 0], [0, 1], [0, 2]],
	ring(8, 1.6),
	[[-2, -2], [-1, -1], [0, 0], [1, 1], [2, 2]],
	[[-2, 2], [-1, 1], [0, 0], [1, 1], [2, 2]],
	[[-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]],
]

// up from the pad's deck to as far as it might reach
export function scatter(seed: number, reach: number, deck: number): Pickup[] {
	const random = Random(seed * 7 + 3)
	const out: Pickup[] = []
	const groups: { x: number, y: number, r: number }[] = []
	const clear = (x: number, y: number, r: number) => groups.every(g => Math.hypot(g.x - x, g.y - y) > g.r + r + GAP)
	for (let y = deck + CLEAR; y < reach; y += 26 + (y - deck) * 0.06) {
		// wider apart and further out as it climbs
		const spread = 20 + (y - deck) * 0.15
		for (let tries = 0; tries < 6; tries++) {
			const fuel = random.next() < FUEL
			const shape = fuel ? [[0, 0] as [number, number]] : SHAPES[Math.floor(random.next() * SHAPES.length)]
			const r = Math.max(...shape.map(([a, b]) => Math.hypot(a, b))) * STEP + 3
			const at = { x: random.range(-spread, spread), y: y + random.range(0, 14) }
			if (!clear(at.x, at.y, r)) continue
			groups.push({ x: at.x, y: at.y, r: r })
			shape.forEach(([a, b], i) => out.push({ x: at.x + a * STEP, y: at.y + b * STEP, kind: fuel ? 'fuel' : 'coin', phase: i * RIPPLE, taken: false }))
			break
		}
	}
	return out
}

function ring(n: number, r: number): [number, number][] {
	return Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r] as [number, number])
}
