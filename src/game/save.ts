// The game's progress in the browser: coins, the best height, what's owned and what's fitted.
// Versioned, so a later level (starting from the Moon) can add to it; checked once on the way in.
import { PARTS, LEVELS, part } from './parts'
import { EXTRAS, START, type Loadout, type Owned } from './rocket'

export const KEY = 'launch.save'
const VERSION = 1

// parts the game no longer has: a save that owns one loses it rather than being refused
// (the parachute, sprint 6: flights end when the fuel does, so nothing comes down)
const RETIRED = ['parachute']

export type Save = { version: 1, coins: number, best: number, owned: Owned, loadout: Loadout }

export function fresh(): Save {
	const owned: Owned = {}
	for (const id of [START.nose, START.body, START.engine]) owned[id] = 0
	return { version: VERSION, coins: 0, best: 0, owned: owned, loadout: { ...START, extras: [] } }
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
	const d = data as Record<string, unknown>
	if (typeof d !== 'object' || d === null) throw new SaveError('not an object')
	if (d.version !== VERSION) throw new SaveError(`version ${String(d.version)}, expected ${VERSION}`)
	const count = (v: unknown, name: string) => {
		if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw new SaveError(`${name} isn't a count`)
		return v
	}
	const owned: Owned = {}
	if (typeof d.owned !== 'object' || d.owned === null) throw new SaveError('no owned parts')
	for (const [id, level] of Object.entries(d.owned)) {
		if (RETIRED.includes(id)) {
			console.info(`Save: "${id}" is no longer a part; it's been taken off`)
			continue
		}
		if (!PARTS.some(p => p.id === id)) throw new SaveError(`owns an unknown part "${id}"`)
		if (typeof level !== 'number' || level < 0 || level > LEVELS || !Number.isInteger(level)) throw new SaveError(`"${id}" is at level ${String(level)}`)
		owned[id] = level
	}
	const l = d.loadout as Record<string, unknown>
	if (typeof l !== 'object' || l === null) throw new SaveError('no loadout')
	const fitted = (id: unknown, slot: string) => {
		if (typeof id !== 'string' || !(id in owned) || part(id).slot !== slot) throw new SaveError(`the ${slot} slot holds "${String(id)}"`)
		return id
	}
	if (!Array.isArray(l.extras) || l.extras.length > EXTRAS) throw new SaveError('extras are wrong')
	return {
		version: VERSION,
		coins: count(d.coins, 'coins'),
		best: count(d.best, 'best'),
		owned: owned,
		loadout: {
			nose: fitted(l.nose, 'nose'),
			body: fitted(l.body, 'body'),
			engine: fitted(l.engine, 'engine'),
			fins: l.fins === null ? null : fitted(l.fins, 'fins'),
			extras: l.extras.filter(e => !RETIRED.includes(e)).map(e => fitted(e, 'extra')),
		},
	}
}
