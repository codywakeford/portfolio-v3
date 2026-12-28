// The numbers the game's feel and balance turn on, in one place: the laws a flight obeys, how hard
// the sky is, and each rocket's own feel as multipliers on what its parts give. The defaults
// here are the game as it ships; in dev a panel on the pad turns them
// live, keeps them in the browser, and copies what changed, to be written back here.
import { reactive } from 'vue'
import { ROCKETS } from './rockets'

export type Laws = {
	lift: number             // 1/s it works up to its pace
	climb: { more: number, over: number }  // the share more pace it has far up, and the drawn m it takes to get most of it
	idle: number             // the least a liquid engine throttles to, climbing
	follow: number           // 1/s a finned rocket's path comes round to its nose, lit
	slide: number            // and a finless one's
	glide: number            // and any's, dry
	gravity: number          // drawn m/s² a dry one's pulled back at
	fade: number             // the share of its speed a dry one loses a second
	lean: number             // °/s a finless rocket topples to one side at its strongest, tipped well over
	steady: number           // °/s a finned one does
	gusts: number            // how fast the topple's strength gusts: 0 is steady
	dash: { time: number, safe: number, reach: number }  // s a dash takes, s of it nothing can hit, × how far every dash goes
}

// a rocket's own feel: multipliers on what its parts give
export type Feel = { pace: number, burn: number, turn: number, lean: number }

export type Busy = {
	hard: number             // × how quickly the patterns harden with height
	rest: number             // × the breather between them
	gap: number              // × the room they leave
	speed: number            // × every flier's speed
	knock: number            // × how hard they shove
	coins: number            // × the chance a cell of sky off the line holds coins
	cans: number             // × how often fuel comes
}

export type Tuning = { laws: Laws, sky: Busy, rockets: Record<string, Feel> }

export const LAWS: Laws = {
	lift: 1.2,
	climb: { more: 0.45, over: 5000 },
	idle: 0.1,
	follow: 5,
	slide: 2.6,
	glide: 1.6,
	gravity: 15,
	fade: 0.06,
	lean: 12,
	steady: 6,
	gusts: 0.5,
	dash: { time: 0.32, safe: 0.25, reach: 1 },
}

export const PLAIN: Feel = { pace: 1, burn: 1, turn: 1, lean: 1 }

// rockets that feel other than their parts say
const FEELS: Record<string, Partial<Feel>> = {
	// keen to fall over: junk fights you on the way up
	junk: { burn: 0.8, lean: 1.4 },
	// each lasts longer than the rocket that found it (balance.ts), whatever its engine drinks
	dart: { burn: 1.35 },
	electron: { burn: 1.35, turn: 1.1 },
	edge: { burn: 1.25 },
	can: { burn: 1.5 },
	ironclad: { burn: 1.75 },
	steelship: { burn: 1.15 },
	heavy: { burn: 1.3 },
	// all the way: fully researched it can just reach the Moon, and a caught can or two makes sure of it
	moonshot: { burn: 1.35 },
}

export function defaults(): Tuning {
	return {
		laws: structuredClone(LAWS),
		sky: {
			hard: 1,
			rest: 1,
			gap: 1,
			speed: 1,
			knock: 0,
			coins: 0.3,
			cans: 1,
		},
		rockets: Object.fromEntries(ROCKETS.map(r => [r.id, { ...PLAIN, ...FEELS[r.id] }])),
	}
}

export function Tune() {
	const start = defaults()
	const now = reactive(structuredClone(start))
	return {
		now: now,
		// a rocket's feel; one the table doesn't know is a bug
		feel(id: string): Feel {
			const f = now.rockets[id]
			if (!f) throw new Error(`Tune: no feel for rocket "${id}"`)
			return f
		},
		// dev only: back to the defaults, a part of them or all
		reset(path?: 'laws' | 'sky' | `rockets.${string}`) {
			const fresh = structuredClone(start)
			if (!path) Object.assign(now, fresh)
			else if (path === 'laws') Object.assign(now.laws, fresh.laws)
			else if (path === 'sky') Object.assign(now.sky, fresh.sky)
			else {
				const id = path.slice('rockets.'.length)
				Object.assign(now.rockets[id], fresh.rockets[id])
			}
		},
		// dev only: every number that differs from the defaults, a line each, to write back
		changes(): string[] {
			return differ(start, now, '')
		},
		// dev only: take what the browser kept, where it still fits the defaults' shape
		restore(text: string) {
			merge(now, JSON.parse(text))
		},
	}
}

export type Tune = ReturnType<typeof Tune>

type Tree = { [key: string]: number | Tree }

function differ(a: unknown, b: unknown, at: string): string[] {
	if (typeof a === 'number' && typeof b === 'number') return a === b ? [] : [`${at}: ${a} → ${round(b)}`]
	if (!isTree(a) || !isTree(b)) return []
	return Object.keys(a).flatMap(k => differ(a[k], b[k], at ? `${at}.${k}` : k))
}

// copies numbers from a kept tuning onto the live one, only where the live one has them
function merge(into: Tree, from: unknown) {
	if (!isTree(from)) return
	for (const k of Object.keys(into)) {
		const v = into[k]
		const w = from[k]
		if (typeof v === 'number' && typeof w === 'number' && Number.isFinite(w)) into[k] = w
		else if (typeof v === 'object') merge(v, w)
	}
}

function isTree(v: unknown): v is Tree {
	return typeof v === 'object' && v !== null
}

const round = (n: number) => Math.round(n * 1000) / 1000
