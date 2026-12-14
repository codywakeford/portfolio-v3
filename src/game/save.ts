// The game's progress in the browser: coins, the best height, the parts owned (and their upgrade
// levels), the rockets of the tree that are yours and the one on the pad. Versioned, so a later level
// (starting from the Moon) can add to it; an older save is walked up a version at a time, then checked
// once on the way in. The ship isn't kept: it's the pad rocket's, as its research fits it (fit.ts).
import { PARTS, LEVELS } from './parts'
import type { Owned } from './figures'
import { isRocket, rocket } from './rockets'
import { brought } from './fit'
import { ROOTS, TREE, closer, home, node } from './tree'

export const KEY = 'launch.save'
const VERSION = 6

// version 1 (sprints 5–6) to 2 (sprint 7): the junk tier was redrawn, so its parts were renamed;
// the parachute went when flights stopped coming down (null); and the pad became a slot
const RENAMED: Record<string, string | null> = {
	cardboard: 'barrel', pvc: 'drum', candy: 'holey-can', powder: 'bell', cap: 'bucket', plywood: 'planks', parachute: null,
}

export type Save = { version: 6, coins: number, best: number, owned: Owned, rockets: string[], rocket: string }

const FIRST = 'junk'

// the junk rocket, its parts, and the dirt pad the pad's tree grows from
export function fresh(): Save {
	return { version: VERSION, coins: 0, best: 0, owned: Object.fromEntries([...brought(FIRST), ROOTS.pad].map(p => [p, 0])), rockets: [FIRST], rocket: FIRST }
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
	if (d.version === 3 || d.version === 4) d = toFive(d)
	if (d.version === 5) d = toSix(d)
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
	const rockets: string[] = []
	for (const id of d.rockets) {
		if (typeof id !== 'string' || !isRocket(id)) throw new SaveError(`owns an unknown rocket "${String(id)}"`)
		const r = rocket(id)
		if (!r.ship) throw new SaveError(`owns "${id}", which is planned`)
		const under = node(id).parent
		if (under && !(under in owned) && !d.rockets.includes(under)) throw new SaveError(`owns "${id}" without "${under}"`)
		const found = home(id)
		if (found && !rockets.includes(found.id)) throw new SaveError(`owns "${id}" without "${found.id}", whose research found it`)
		const missing = brought(id).find(p => !(p in owned))
		if (missing) throw new SaveError(`owns "${id}" without its part "${missing}"`)
		// each pair that close each other is caught at the second of them
		const taken = closer(id, rockets)
		if (taken) throw new SaveError(`owns "${id}" and "${taken.id}", which close each other`)
		rockets.push(id)
	}
	if (typeof d.rocket !== 'string' || !rockets.includes(d.rocket)) throw new SaveError(`flies "${String(d.rocket)}", which isn't one of its rockets`)
	return { version: VERSION, coins: count(d.coins, 'coins'), best: count(d.best, 'best'), owned: owned, rockets: rockets, rocket: d.rocket }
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

// a version 3 or 4 save in version 5's shape: the research tree. The parts it owns are kept, at their
// levels; of a version 4 save's rockets, those still in the tree and built, in the tree's order, each
// with what's under it owned (a part at level 0); a version 3 save had none. It flies the rocket it
// did if that's kept, or the junk rocket
function toFive(d: Record<string, unknown>): Record<string, unknown> {
	const owned: Record<string, unknown> = typeof d.owned === 'object' && d.owned !== null ? { ...d.owned } : {}
	const had = Array.isArray(d.rockets) ? d.rockets : []
	const rockets: string[] = []
	for (const n of TREE) {
		if (!isRocket(n.id) || !rocket(n.id).ship || !(n.id === FIRST || had.includes(n.id)) || closer(n.id, rockets)) continue
		const found = home(n.id)
		if (found && !rockets.includes(found.id)) continue
		for (const p of brought(n.id)) if (!(p in owned)) owned[p] = 0
		rockets.push(n.id)
	}
	const filled = fill(owned, [])
	const flies = typeof d.rocket === 'string' && rockets.includes(d.rocket) ? d.rocket : FIRST
	const lost = had.filter(id => typeof id === 'string' && !rockets.includes(id))
	console.info(`Save: moved from version ${String(d.version)} to 5 (the research tree: ${rockets.length} rocket${rockets.length === 1 ? '' : 's'}, flying ${flies}, ${filled} part${filled === 1 ? '' : 's'} filled in under ones owned${lost.length ? `; gone from the tree: ${lost.join(', ')}` : ''})`)
	const { ship: _, ...rest } = d
	return { ...rest, version: 5, owned: owned, rockets: rockets, rocket: flies }
}

// a version 5 save in version 6's shape: the backyard grown to ten branches, and the pad a tree of its
// own. What it owns is kept; the dirt pad is owned; and whatever now stands over parts it doesn't own,
// a rocket moved up a branch (the Dart is found by fins now) or a part moved to another, has them filled
// in at the top of their levels, as buying it would have needed
function toSix(d: Record<string, unknown>): Record<string, unknown> {
	const owned: Record<string, unknown> = typeof d.owned === 'object' && d.owned !== null ? { ...d.owned } : {}
	if (!(ROOTS.pad in owned)) owned[ROOTS.pad] = 0
	const rockets = Array.isArray(d.rockets) ? d.rockets.filter((id): id is string => typeof id === 'string' && isRocket(id)) : []
	const filled = fill(owned, rockets)
	console.info(`Save: moved from version 5 to 6 (ten branches and the pad's tree: ${filled} part${filled === 1 ? '' : 's'} filled in under ones owned)`)
	return { ...d, version: 6, owned: owned }
}

// every part under one owned, or under an owned rocket, is owned at the top of its levels; how many
// were filled in
function fill(owned: Record<string, unknown>, rockets: string[]): number {
	let filled = 0
	for (const n of [...TREE].reverse()) {
		if (isRocket(n.id) ? !rockets.includes(n.id) : !(n.id in owned)) continue
		for (let p = n.parent; p && !isRocket(p); p = node(p).parent) {
			if (p in owned) continue
			owned[p] = LEVELS
			filled++
		}
	}
	return filled
}
