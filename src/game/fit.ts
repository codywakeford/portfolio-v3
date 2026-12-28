// The ship a rocket flies with what's been researched and what's been chosen. Owning a part isn't
// flying it: each choice (a slot, or a group of extras) holds one part, the one picked (Fitted), and
// with nothing picked the furthest owned, so buying a part puts it on. A rocket's own pieces, its nose,
// tank, engine, boosters, fins and rigging, are chosen from its own research and for it alone; its fuel
// and its computer, defence and jets are chosen once for every rocket they fit: the backyard's fit any,
// a family's only its own. The other extras are each switched on or off, and what's built round the pad
// is always there. Stages come from the
// rigging (each new one a copy of the top stage), and the tank and engine go in every stage.
import { PARTS, part, type Part } from './parts'
import { needs, rocket } from './rockets'
import { TREE, depth, home } from './tree'
import type { Owned } from './figures'
import type { Ship } from './ship'

// a choice's part: picked, or null for none (the rocket's frame's own)
export type Picks = Record<string, string | null>
export type Fitted = {
	rockets: Record<string, Picks>  // each rocket's own pieces, by choice
	all: Picks                      // fuel and the groups of extras, for every rocket
	off: string[]                   // extras switched off
}

export const NOTHING_FITTED: Fitted = { rockets: {}, all: {}, off: [] }

// the choices of a rocket's own; the rest are everyone's
const OWN = ['nose', 'body', 'engine', 'booster', 'fins', 'rig'] as const

// what a part is chosen as, and whose choice: a rocket's own piece, everyone's, a switch, or always on
export type Choice = { key: string, whose: 'rocket' } | { key: string, whose: 'all' } | { key: null, whose: 'switch' } | { key: null, whose: 'always' }
export function choice(p: Part): Choice {
	if ((OWN as readonly string[]).includes(p.slot)) return { key: p.slot, whose: 'rocket' }
	if (p.slot === 'fuel') return { key: 'fuel', whose: 'all' }
	if (p.group) return { key: p.group, whose: 'all' }
	if (p.slot === 'extra') return { key: null, whose: 'switch' }
	return { key: null, whose: 'always' }
}

export function fit(id: string, owned: Owned, fitted: Fitted = NOTHING_FITTED): Ship {
	const frame = rocket(id).ship
	const mine = TREE.filter(n => n.id in owned && home(n.id)?.id === id).map(n => n.id)
	const all = PARTS.filter(p => p.id in owned && fits(p.id, id)).map(p => p.id)
	const picks = fitted.rockets[id] ?? {}
	// a choice's part: the one picked, or the furthest of those it can be. One picked for every rocket may
	// not fit this one; one picked for this one always should
	const chosen = (key: string, from: string[], made: Picks): string | null => {
		const can = from.filter(p => choice(part(p)).key === key)
		if (!(key in made)) return furthest(can)
		const picked = made[key]
		if (picked !== null && !can.includes(picked)) {
			if (made === picks) throw new Error(`fit: "${picked}" is picked as ${id}'s ${key}, but it can't be`)
			return furthest(can)
		}
		return picked
	}

	const tank = chosen('body', mine, picks)
	const engine = chosen('engine', mine, picks)
	const rig = chosen('rig', mine, picks)
	const count = Math.max(frame.stages.length, rig ? part(rig).stats.stages ?? 1 : 1)
	const stages = frame.stages.map(s => ({ tank: tank ?? s.tank, engine: engine ?? s.engine }))
	while (stages.length < count) stages.push({ ...stages[stages.length - 1] })
	const groups = ['computer', 'defence', 'dash'].map(g => chosen(g, all, fitted.all)).filter((g): g is string => g !== null)
	const on = all.filter(p => {
		const c = choice(part(p))
		return c.whose === 'always' && part(p).slot === 'site' || c.whose === 'switch' && !fitted.off.includes(p)
	})

	return {
		nose: chosen('nose', mine, picks) ?? frame.nose,
		stages: stages,
		boosters: chosen('booster', mine, picks) ?? frame.boosters,
		fins: chosen('fins', mine, picks) ?? frame.fins,
		fuel: chosen('fuel', all, fitted.all) ?? frame.fuel,
		gadgets: [...on, ...groups],
		pad: furthest(all.filter(p => part(p).slot === 'pad')) ?? frame.pad,
		rig: rig,
	}
}

// the parts a rocket comes with when it's bought: those of its frame in its own research. The rest of
// its frame it flies with but doesn't own, so nothing elsewhere in the tree is given away
export function brought(id: string): string[] {
	return needs(rocket(id).ship).filter(p => home(p)?.id === id)
}

// whether a part can go on a rocket at all: the backyard's and the pad's on any, a family's on its own
export function fits(p: string, id: string): boolean {
	const whose = home(p)
	return whose === null || whose.lineage === 'trunk' || whose.lineage === rocket(id).lineage
}

// whether a part is on the ship as it's fitted
export function aboard(ship: Ship, id: string): boolean {
	return ship.nose === id || ship.fins === id || ship.boosters === id || ship.fuel === id || ship.pad === id || ship.rig === id
		|| ship.gadgets.includes(id) || ship.stages.some(s => s.tank === id || s.engine === id)
}

// the furthest up the tree of some parts, the later of two as far
function furthest(ids: string[]): string | null {
	let best: string | null = null
	for (const id of ids) if (!best || depth(id) >= depth(best)) best = id
	return best
}
