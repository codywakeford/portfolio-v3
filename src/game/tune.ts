// The numbers the game's feel and balance turn on, in one place: the laws a flight obeys, how busy the
// sky is band by band, and each rocket's own feel as multipliers on what its parts give. The defaults
// here (and each band's in the level) are the game as it ships; in dev a panel on the pad turns them
// live, keeps them in the browser, and copies what changed, to be written back here.
import { reactive } from 'vue'
import type { Level } from '../world/levels'
import { ROCKETS } from './rockets'

export type Laws = {
	gravity: number          // m/s²
	air: number              // kg/m³ at sea level
	thin: number             // m: the air thins by e every this far up
	lean: number             // °/s a finless rocket topples to one side at its strongest, tipped well over
	steady: number           // °/s a finned one does
	gusts: number            // how fast the topple's strength gusts: 0 is steady
	follow: number           // 1/s the air turns a finned rocket's path to its nose, at sea level
	slide: number            // and a finless one's
	unstable: { thrust: number, drag: number }   // what a finless rocket keeps of its thrust, and its drag
	dash: { time: number, safe: number, reach: number }  // s a dash takes, s of it nothing can hit, × how far every dash goes
}

// a rocket's own feel: multipliers on what its parts give
export type Feel = { thrust: number, mass: number, turn: number, drag: number, lean: number }

export type Busy = {
	zones: Record<string, { density: number, aimed: number }>   // things per 100 m of sky, and the share aimed
	speed: number            // × every flier's speed
	knock: number            // × how hard they shove
	coins: number            // × the chance a cell of sky holds coins
	fuel: number             // the share of those that are a fuel can
}

export type Tuning = { laws: Laws, sky: Busy, rockets: Record<string, Feel> }

export const LAWS: Laws = {
	gravity: 9.81,
	air: 1.225,
	thin: 8500,
	lean: 12,
	steady: 20,
	gusts: 0.5,
	follow: 2.5,
	slide: 0.8,
	unstable: { thrust: 0.7, drag: 1.6 },
	dash: { time: 0.32, safe: 0.25, reach: 1 },
}

export const PLAIN: Feel = { thrust: 1, mass: 1, turn: 1, drag: 1, lean: 1 }

// rockets that feel other than their parts say
const FEELS: Record<string, Partial<Feel>> = {
	// heavy and keen to fall over, but it shoves: junk gets off the ground and fights you on the way up
	junk: { thrust: 3, mass: 1.3, turn: 0.75, drag: 1.7, lean: 1.55 },
}

export function defaults(level: Level): Tuning {
	return {
		laws: structuredClone(LAWS),
		sky: {
			zones: Object.fromEntries(level.zones.map(z => [z.id, { density: z.density, aimed: z.aimed }])),
			speed: 1,
			knock: 0,
			coins: 2.5,
			fuel: 0.45,
		},
		rockets: Object.fromEntries(ROCKETS.map(r => [r.id, { ...PLAIN, ...FEELS[r.id] }])),
	}
}

export function Tune(opts: { level: Level }) {
	const start = defaults(opts.level)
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
