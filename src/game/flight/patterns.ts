// What the sky throws at a flight, a problem at a time: a wall with a way through it, a slalom, a
// crossing, a giant to go round, a corridor, things falling. Each is laid out along the way the
// rocket is heading, up, across or between, with coins along the way through, so following the coins is flying well. How hard (0 to 1) sets
// how far off the line the way is, how tight, and how quickly the pieces follow; the breather after is
// the sky's (sky.ts). Values in, values out, in drawn metres: y out along the
// way from the pattern's foot, x to its right.
import type { Random } from '../../world/random'
import { FLIERS, LARGER, type FlierId } from '../../world/levels/fliers'
import type { Cast } from '../../world/levels'

// at: where it'll be as the rocket gets to its height
export type Thing = { id: FlierId, x: number, y: number }
export type Pattern = { things: Thing[], coins: { x: number, y: number }[], tall: number }
export type PatternId = keyof typeof PATTERNS

// cast: what flies in this band, by the part it can play; hard: 0 to 1; pace: drawn m/s the rocket
// flies at; girth: half its width; room: × the space the way through leaves
export type Setting = { random: ReturnType<typeof Random>, cast: Cast, hard: number, pace: number, girth: number, room: number }

const LEAK = 9     // m between a wall's pieces: too tight to count on
const REACH = 95   // m a wall reaches from its gap, either side
const COIN = 8     // m between coins on a trail

const wide = (id: FlierId) => FLIERS[id].size.w * LARGER
const high = (id: FlierId) => FLIERS[id].size.h * LARGER
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const sideOf = (s: Setting): 1 | -1 => s.random.next() < 0.5 ? -1 : 1
const one = <T>(s: Setting, from: readonly T[]): T => from[Math.floor(s.random.next() * from.length)]
// the way through, wall to wall
const gap = (s: Setting) => (mix(38, 19, s.hard) + s.girth * 2) * s.room
const column = (x: number, from: number, n: number) => Array.from({ length: n }, (_, i) => ({ x: x, y: from + i * COIN }))

export const PATTERNS = {
	// a row across the sky, with one way through, off to a side
	wall(s: Setting): Pattern {
		const id = one(s, s.cast.brick)
		const w = wide(id)
		const at = sideOf(s) * s.random.range(0.7, 1) * mix(14, 46, s.hard)
		const things: Thing[] = []
		for (const side of [-1, 1]) {
			for (let x = gap(s) / 2 + w / 2; x < REACH * mix(0.5, 1, s.hard) + w / 2; x += w + LEAK) things.push({ id: id, x: at + side * x, y: s.random.range(-3, 3) })
		}
		return { things: things, coins: column(at, -COIN * 2, 5), tall: high(id) }
	},

	// one after another in the way, on alternate sides, so the line weaves
	slalom(s: Setting): Pattern {
		const id = one(s, s.cast.brick)
		const step = Math.max(high(id) + 16, s.pace * mix(1.5, 0.95, s.hard))
		const n = 3 + Math.round(s.hard * 2)
		const off = wide(id) * 0.3 + 2
		let side = sideOf(s)
		const things: Thing[] = []
		const coins: Pattern['coins'] = []
		for (let i = 0; i < n; i++, side = side === 1 ? -1 : 1) {
			things.push({ id: id, x: side * off, y: i * step })
			// past it on the open side
			coins.push(...column(-side * (wide(id) / 2 - off + s.girth + 7), i * step - COIN, 3))
		}
		return { things: things, coins: coins, tall: (n - 1) * step + high(id) }
	},

	// something flying straight across the line, timed to meet it; then, later on, more
	crossing(s: Setting): Pattern {
		const n = 1 + Math.round(s.hard * 2)
		const step = s.pace * mix(1.3, 0.8, s.hard)
		const things = Array.from({ length: n }, (_, i): Thing => ({ id: one(s, s.cast.mover), x: s.random.range(-5, 5), y: i * step }))
		return { things: things, coins: column(0, step * (n - 1) + 24, 4), tall: step * (n - 1) + 20 }
	},

	// something huge across the line, nearer round one side than the other
	giant(s: Setting): Pattern {
		const id = one(s, s.cast.giant)
		const side = sideOf(s)
		const x = side * wide(id) * mix(0.34, 0.2, s.hard)
		const round = x - side * (wide(id) / 2 + s.girth + 8)
		return { things: [{ id: id, x: x, y: 0 }], coins: column(round, -COIN * 2, 6), tall: high(id) }
	},

	// two sides of a corridor that wanders as it climbs
	corridor(s: Setting): Pattern {
		const id = one(s, s.cast.brick)
		const step = Math.max(high(id) + 10, s.pace * 0.55)
		const n = 4 + Math.round(s.hard * 2)
		const half = gap(s) / 2 + wide(id) / 2 + 3
		const things: Thing[] = []
		const coins: Pattern['coins'] = []
		let way = sideOf(s)
		let x = 0
		for (let i = 0; i < n; i++) {
			things.push({ id: id, x: x - half, y: i * step }, { id: id, x: x + half, y: i * step })
			coins.push({ x: x, y: i * step }, { x: x + way * mix(4, 10, s.hard), y: (i + 0.5) * step })
			if (s.random.next() < 0.35) way = way === 1 ? -1 : 1
			x += way * mix(8, 20, s.hard)
		}
		return { things: things, coins: coins, tall: (n - 1) * step + high(id) }
	},

	// down past the rocket, one here, one there
	falling(s: Setting): Pattern {
		const step = s.pace * mix(0.8, 0.5, s.hard)
		const n = 3 + Math.round(s.hard * 3)
		let side = sideOf(s)
		const things = Array.from({ length: n }, (_, i): Thing => {
			side = side === 1 ? -1 : 1
			return { id: one(s, s.cast.falling), x: side * s.random.range(0, 26), y: i * step }
		})
		return { things: things, coins: column(0, n * step, 4), tall: n * step }
	},
}

// the patterns a band can play, given its cast, as they come in with height: the simplest first
const FROM: Record<PatternId, number> = { wall: 0, crossing: 0, giant: 0, falling: 0, slalom: 0.04, corridor: 0.2 }
const NEEDS: Record<PatternId, keyof Cast> = { wall: 'brick', slalom: 'brick', corridor: 'brick', crossing: 'mover', giant: 'giant', falling: 'falling' }

// the next pattern: never the same twice running, if there's another
export function next(s: Setting, last: PatternId | null): PatternId {
	const can = (Object.keys(PATTERNS) as PatternId[]).filter(id => s.cast[NEEDS[id]].length > 0 && s.hard >= FROM[id])
	const fresh = can.filter(id => id !== last)
	return one(s, fresh.length ? fresh : can)
}
