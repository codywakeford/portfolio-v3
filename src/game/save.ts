// The game's progress in the browser: coins, the best height, what's owned and what's fitted.
// Versioned, so a later level (starting from the Moon) can add to it; checked once on the way in.
import { PARTS, LEVELS, part } from './parts'
import { EXTRAS, START, type Loadout, type Owned } from './rocket'

export const KEY = 'launch.save'
const VERSION = 2

// version 1 (sprints 5–6) to 2 (sprint 7): the junk tier was redrawn, so its parts were renamed;
// the parachute went when flights stopped coming down (null); and the pad became a slot
const RENAMED: Record<string, string | null> = {
	cardboard: 'barrel', pvc: 'drum', candy: 'holey-can', powder: 'bell', cap: 'bucket', plywood: 'planks', parachute: null,
}

export type Save = { version: 2, coins: number, best: number, owned: Owned, loadout: Loadout }

export function fresh(): Save {
	const owned: Owned = {}
	for (const id of [START.nose, START.body, START.engine, START.pad]) owned[id] = 0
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
	if (typeof data !== 'object' || data === null) throw new SaveError('not an object')
	const d = (data as Record<string, unknown>).version === 1 ? migrate(data as Record<string, unknown>) : data as Record<string, unknown>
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
			extras: l.extras.map(e => fitted(e, 'extra')),
			pad: fitted(l.pad, 'pad'),
		},
	}
}

// a version 1 save in version 2's shape, still to be checked like any other
function migrate(d: Record<string, unknown>): Record<string, unknown> {
	const rename = (id: unknown) => typeof id === 'string' && id in RENAMED ? RENAMED[id] : id
	const owned: Record<string, unknown> = { dirt: 0 }
	if (typeof d.owned === 'object' && d.owned !== null) {
		for (const [id, level] of Object.entries(d.owned)) {
			const to = rename(id)
			if (typeof to === 'string') owned[to] = level
		}
	}
	const l = (typeof d.loadout === 'object' && d.loadout !== null ? d.loadout : {}) as Record<string, unknown>
	const extras = Array.isArray(l.extras) ? l.extras.map(rename).filter(e => e !== null) : l.extras
	console.info('Save: moved from version 1 to 2 (the junk tier renamed, the parachute gone, a dirt pad added)')
	return { ...d, version: 2, owned: owned, loadout: { ...l, nose: rename(l.nose), body: rename(l.body), engine: rename(l.engine), fins: rename(l.fins), extras: extras, pad: 'dirt' } }
}
