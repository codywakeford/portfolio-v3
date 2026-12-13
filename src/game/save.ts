// The game's progress in the browser: coins, the best height, what's researched and the ship as
// it's put together. Versioned, so a later level (starting from the Moon) can add to it; an older
// save is walked up a version at a time, then checked once on the way in.
import { PARTS, LEVELS, part, type Slot } from './parts'
import { START, capacity, type Ship } from './ship'
import type { Owned } from './figures'

export const KEY = 'launch.save'
const VERSION = 3

// version 1 (sprints 5–6) to 2 (sprint 7): the junk tier was redrawn, so its parts were renamed;
// the parachute went when flights stopped coming down (null); and the pad became a slot
const RENAMED: Record<string, string | null> = {
	cardboard: 'barrel', pvc: 'drum', candy: 'holey-can', powder: 'bell', cap: 'bucket', plywood: 'planks', parachute: null,
}

export type Save = { version: 3, coins: number, best: number, owned: Owned, ship: Ship }

export function fresh(): Save {
	const owned: Owned = {}
	for (const id of ['bucket', 'barrel', 'holey-can', 'dirt']) owned[id] = 0
	return { version: VERSION, coins: 0, best: 0, owned: owned, ship: structuredClone(START) }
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
	if (d.version === 1) d = toTwo(d)
	if (d.version === 2) d = toThree(d)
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
	const l = d.ship as Record<string, unknown>
	if (typeof l !== 'object' || l === null) throw new SaveError('no ship')
	const fitted = (id: unknown, slot: Slot) => {
		if (typeof id !== 'string' || !(id in owned) || part(id).slot !== slot) throw new SaveError(`the ${slot} socket holds "${String(id)}"`)
		return id
	}
	const maybe = (id: unknown, slot: Slot) => id === null ? null : fitted(id, slot)
	const can = capacity(owned)
	if (!Array.isArray(l.stages) || l.stages.length < 1 || l.stages.length > can.stages) throw new SaveError('the stages are wrong')
	if (!Array.isArray(l.gadgets) || l.gadgets.length > can.mounts || new Set(l.gadgets).size !== l.gadgets.length) throw new SaveError('the gadgets are wrong')
	return {
		version: VERSION,
		coins: count(d.coins, 'coins'),
		best: count(d.best, 'best'),
		owned: owned,
		ship: {
			nose: fitted(l.nose, 'nose'),
			stages: l.stages.map((s: unknown) => {
				if (typeof s !== 'object' || s === null) throw new SaveError('a stage isn\'t an object')
				const st = s as Record<string, unknown>
				return { tank: maybe(st.tank, 'body'), engine: maybe(st.engine, 'engine') }
			}),
			boosters: maybe(l.boosters, 'booster'),
			fins: maybe(l.fins, 'fins'),
			gadgets: l.gadgets.map(g => fitted(g, 'extra')),
			pad: fitted(l.pad, 'pad'),
		},
	}
}

// a version 1 save in version 2's shape, still to be checked like any other
function toTwo(d: Record<string, unknown>): Record<string, unknown> {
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

// a version 2 save in version 3's shape: one stage, its body and engine; extras are gadgets
function toThree(d: Record<string, unknown>): Record<string, unknown> {
	const l = (typeof d.loadout === 'object' && d.loadout !== null ? d.loadout : {}) as Record<string, unknown>
	console.info('Save: moved from version 2 to 3 (the rocket is a ship of stages)')
	const { loadout: _, ...rest } = d
	return { ...rest, version: 3, ship: { nose: l.nose, stages: [{ tank: l.body, engine: l.engine }], boosters: null, fins: l.fins, gadgets: l.extras, pad: l.pad } }
}
