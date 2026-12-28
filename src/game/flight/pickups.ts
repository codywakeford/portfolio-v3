// What's waiting in the sky: the trails and cans laid with what's in the way (sky.ts), and round them
// coins in shapes (a row, a column, a ring, a diagonal, an arrow), everywhere a rocket might go, up or
// sideways, for any distance. The sky is cut into
// cells, each holding at most one group, kept inside it so groups never touch; a cell is filled from
// its own hash when the rocket comes near and forgotten when it's far, and what's been caught stays
// caught. Higher up, fewer cells hold anything.
import type { Busy } from '../tune'
import type { Sight } from '../../world/play'
import { Random } from '../../world/random'
import type { Laid } from './sky'

export type Pickup = { x: number, y: number, kind: 'coin' | 'fuel' | 'spanner', phase: number, key: string }

const CELL = 80      // m square that holds at most one group
const STEP = 6       // m between coins in a shape
const GAP = 10       // m kept clear round a group, inside its cell
const CLEAR = 110    // m above the deck kept empty: the tower's 72 m and room to get going
const RIPPLE = 0.12  // s each coin in a group spins behind the one before
const NEAR = 120     // m past the screen's edges cells are filled, so a group is there before it's seen
const FAR = 400      // and past that, forgotten

// each shape as offsets from its middle, in coin steps
const SHAPES: [number, number][][] = [
	[[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0]],
	[[0, -2], [0, -1], [0, 0], [0, 1], [0, 2]],
	ring(8, 1.6),
	[[-2, -2], [-1, -1], [0, 0], [1, 1], [2, 2]],
	[[-2, 2], [-1, 1], [0, 0], [1, 1], [2, 2]],
	[[-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]],
]

// deck: m the pad stands the rocket up, so heights count from it; busy: how likely coins are
export function Pickups(opts: { seed: number, deck: number, busy: Busy }) {
	const cells = new Map<string, Pickup[]>()
	const caught = new Set<string>()
	// laid with a pattern: a trail's coins, or a can; and how many have been
	let laid: Pickup[] = []
	let trails = 0

	return {
		// a pattern's trail of coins, its cans, and what mends the hull
		lay(l: Laid & { spanners: { x: number, y: number }[] }) {
			trails++
			laid.push(...l.coins.map((c, i): Pickup => ({ ...c, kind: 'coin', phase: i * RIPPLE, key: `trail${trails}:${i}` })))
			laid.push(...l.cans.map((c, i): Pickup => ({ ...c, kind: 'fuel', phase: 0, key: `can${trails}:${i}` })))
			laid.push(...l.spanners.map((c, i): Pickup => ({ ...c, kind: 'spanner', phase: 0, key: `spanner${trails}:${i}` })))
		},
		// fill the cells round what the screen shows of the sky, and forget those far behind
		around(x: number, y: number, sight: Sight) {
			const side = sight.side + NEAR
			for (let cx = Math.floor((x - side) / CELL); cx <= Math.floor((x + side) / CELL); cx++) {
				for (let cy = Math.floor((y - sight.down - NEAR) / CELL); cy <= Math.floor((y + sight.up + NEAR) / CELL); cy++) {
					const key = `${cx},${cy}`
					if (!cells.has(key)) cells.set(key, fill(cx, cy, key))
				}
			}
			laid = laid.filter(p => p.y > y - sight.down - FAR && Math.abs(p.x - x) < side + FAR)
			for (const key of cells.keys()) {
				const [cx, cy] = key.split(',').map(Number)
				if (Math.abs((cx + 0.5) * CELL - x) > side + FAR || Math.abs((cy + 0.5) * CELL - y) > sight.up + NEAR + FAR) cells.delete(key)
			}
		},
		live(): Pickup[] {
			return [...laid, ...cells.values()].flat()
		},
		take(p: Pickup) {
			caught.add(p.key)
			laid = laid.filter(l => l !== p)
			const list = cells.get(p.key.slice(0, p.key.lastIndexOf(':')))
			const at = list?.indexOf(p) ?? -1
			if (at >= 0) list?.splice(at, 1)
		},
	}

	// a cell's group, if it has one: the chance falls with height
	function fill(cx: number, cy: number, cell: string): Pickup[] {
		const random = Random((Math.imul(cx, 0x9e3779b1) ^ Math.imul(cy, 0x85ebca77) ^ Math.imul(opts.seed * 7 + 3, 0xc2b2ae3d)) >>> 0)
		const up = (cy + 0.5) * CELL - opts.deck
		if (up < CLEAR || random.next() > Math.min(0.6, 14 / (26 + up * 0.06)) * opts.busy.coins) return []
		const shape = SHAPES[Math.floor(random.next() * SHAPES.length)]
		const r = Math.max(...shape.map(([a, b]) => Math.hypot(a, b))) * STEP + 3
		const room = CELL / 2 - r - GAP / 2
		const at = { x: (cx + 0.5) * CELL + random.range(-room, room), y: (cy + 0.5) * CELL + random.range(-room, room) }
		return shape
			.map(([a, b], i): Pickup => ({ x: at.x + a * STEP, y: at.y + b * STEP, kind: 'coin', phase: i * RIPPLE, key: `${cell}:${i}` }))
			.filter(p => !caught.has(p.key))
	}
}

function ring(n: number, r: number): [number, number][] {
	return Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r] as [number, number])
}

export type Pickups = ReturnType<typeof Pickups>
