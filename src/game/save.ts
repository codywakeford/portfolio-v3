// The game's progress in the browser: coins, the best height, the parts owned (and their upgrade
// levels), the rockets of the tree that are yours and the one on the pad. Versioned: an older
// save is brought up to this one, then checked once on the way in. The ship isn't kept: it's the pad rocket's, as its research and what's been
// chosen of it fit it (fit.ts).
import { PARTS, LEVELS, part, upgradeCost } from './parts'
import type { Owned } from './figures'
import { LINEAGES, isRocket, rocket, type GoalId } from './rockets'
import { NOTHING_FITTED, brought, choice, type Fitted, type Picks } from './fit'
import { ROOTS, closer, home, node } from './tree'

export const KEY = 'launch.save'
const VERSION = 8

// goals: the families' endings reached; borrowed: the Moonshot has been tried
export type Save = { version: 8, coins: number, best: number, owned: Owned, rockets: string[], rocket: string, fitted: Fitted, goals: GoalId[], borrowed: boolean }

const FIRST = 'junk'

// the junk rocket, its parts, and the dirt pad the pad's tree grows from
export function fresh(): Save {
	return { version: VERSION, coins: 0, best: 0, owned: Object.fromEntries([...brought(FIRST), ROOTS.pad].map(p => [p, 0])), rockets: [FIRST], rocket: FIRST, fitted: structuredClone(NOTHING_FITTED), goals: [], borrowed: false }
}

export class SaveError extends Error {}

// a save as stored, or a SaveError saying what's wrong with it
export function parse(text: string): Save {
	let data: unknown
	try {
		data = JSON.parse(text)
	}
	catch {
		throw new SaveError('not JSON')
	}
	if (typeof data !== 'object' || data === null) throw new SaveError('not an object')
	let d = data as Record<string, unknown>
	if (typeof d.version === 'number' && d.version < VERSION) d = older(d)
	if (d.version !== VERSION) throw new SaveError(`version ${String(d.version)}, expected ${VERSION}`)
	const count = (v: unknown, name: string) => {
		if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw new SaveError(`${name} isn't a count`)
		return v
	}
	const owned: Owned = {}
	if (typeof d.owned !== 'object' || d.owned === null) throw new SaveError('no owned parts')
	for (const [id, level] of Object.entries(d.owned)) {
		if (!PARTS.some(p => p.id === id)) throw new SaveError(`owns an unknown part "${id}"`)
		if (typeof level !== 'number' || level < 0 || level > LEVELS || !Number.isInteger(level)) throw new SaveError(`"${id}" is at level ${String(level)}`)
		owned[id] = level
	}
	if (!(ROOTS.pad in owned)) throw new SaveError(`owns no "${ROOTS.pad}", the pad's tree's root`)
	if (!Array.isArray(d.rockets) || !d.rockets.includes(FIRST)) throw new SaveError('the rockets are wrong')
	const goals: GoalId[] = []
	if (!Array.isArray(d.goals)) throw new SaveError('no list of goals')
	for (const g of d.goals) {
		const known = LINEAGES.find(l => l.goal?.id === g)?.goal
		if (!known) throw new SaveError(`has reached an unknown goal "${String(g)}"`)
		goals.push(known.id)
	}
	const rockets: string[] = []
	for (const id of d.rockets) {
		if (typeof id !== 'string' || !isRocket(id)) throw new SaveError(`owns an unknown rocket "${String(id)}"`)
		const under = node(id).parent
		if (under && !(under in owned) && !d.rockets.includes(under)) throw new SaveError(`owns "${id}" without "${under}"`)
		const found = home(id)
		if (found && !rockets.includes(found.id)) throw new SaveError(`owns "${id}" without "${found.id}", whose research found it`)
		const missing = brought(id).find(p => !(p in owned))
		if (missing) throw new SaveError(`owns "${id}" without its part "${missing}"`)
		// each pair that close each other is caught at the second of them
		const taken = closer(id, rockets, goals)
		if (taken) throw new SaveError(`owns "${id}" and "${taken.id}", which close each other`)
		rockets.push(id)
	}
	if (typeof d.rocket !== 'string' || !rockets.includes(d.rocket)) throw new SaveError(`flies "${String(d.rocket)}", which isn't one of its rockets`)
	return { version: VERSION, coins: count(d.coins, 'coins'), best: count(d.best, 'best'), owned: owned, rockets: rockets, rocket: d.rocket, fitted: fitted(d.fitted, owned, rockets), goals: goals, borrowed: d.borrowed === true }
}

// what's been chosen, each pick an owned part of the choice it's picked for, for a rocket that's yours
function fitted(v: unknown, owned: Owned, rockets: string[]): Fitted {
	if (typeof v !== 'object' || v === null) throw new SaveError('no fitted parts')
	const f = v as Record<string, unknown>
	const picks = (p: unknown, whose: 'rocket' | 'all', what: string): Picks => {
		if (typeof p !== 'object' || p === null) throw new SaveError(`${what}'s picks aren't a table`)
		const out: Picks = {}
		for (const [key, id] of Object.entries(p)) {
			if (id !== null) {
				if (typeof id !== 'string' || !(id in owned)) throw new SaveError(`${what} has "${String(id)}" picked, which it doesn't own`)
				const c = choice(part(id))
				if (c.key !== key || c.whose !== whose) throw new SaveError(`${what} has "${id}" picked as its ${key}`)
			}
			out[key] = id
		}
		return out
	}
	if (typeof f.rockets !== 'object' || f.rockets === null) throw new SaveError('no rockets\' picks')
	const mine: Record<string, Picks> = {}
	for (const [id, p] of Object.entries(f.rockets)) {
		if (!rockets.includes(id)) throw new SaveError(`has picks for "${id}", which isn't one of its rockets`)
		mine[id] = picks(p, 'rocket', id)
	}
	if (!Array.isArray(f.off)) throw new SaveError('no list of extras switched off')
	const off: string[] = []
	for (const id of f.off) {
		if (typeof id !== 'string' || !(id in owned) || choice(part(id)).whose !== 'switch') throw new SaveError(`has "${String(id)}" switched off, which isn't an extra it owns`)
		off.push(id)
	}
	return { rockets: mine, all: picks(f.all, 'all', 'every rocket'), off: off }
}

// a save from before the tree was redrawn (version 8): its parts and rockets were different ones, so what
// they were worth comes back as coins, with the best height, to be spent again
function older(d: Record<string, unknown>): Record<string, unknown> {
	const owned = typeof d.owned === 'object' && d.owned !== null ? Object.entries(d.owned) : []
	const parts = owned.reduce((sum, [id, level]) => {
		const p = PARTS.find(p => p.id === id)
		if (!p || typeof level !== 'number') return sum
		return sum + p.cost + Array.from({ length: Math.min(level, LEVELS) }, (_, l) => upgradeCost(p, l)).reduce((a, c) => a + c, 0)
	}, 0)
	const rockets = Array.isArray(d.rockets) ? d.rockets.reduce((sum: number, id) => sum + (typeof id === 'string' && isRocket(id) ? rocket(id).cost : 0), 0) : 0
	console.info(`Save: moved from version ${String(d.version)} to ${VERSION} (a new tree: $${parts + rockets} back for what was owned)`)
	return { ...fresh(), coins: Math.round((typeof d.coins === 'number' ? d.coins : 0) + parts + rockets), best: typeof d.best === 'number' ? d.best : 0 }
}
