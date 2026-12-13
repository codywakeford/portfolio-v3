// A rocket as the player puts it together: stages from the bottom up (a tank and an engine each, either
// possibly still empty), a pair of boosters, fins, a nose, gadgets and the pad. Nothing is
// positioned: each part goes in a socket that takes its kind. Sockets are named as the art's pieces
// are ('s0.tank', 's1.engine', 'nose', 'fins', 'boosters'), plus 'g0'… for gadget mounts, 'pad', and
// 'stage', a new stage under the nose.
import { PARTS, part, type Slot } from './parts'
import { part as artPart, type Build } from '../world/art'
import type { Owned } from './figures'

export type ShipStage = { tank: string | null, engine: string | null }

export type Ship = {
	nose: string
	stages: ShipStage[]       // the bottom one first
	boosters: string | null
	fins: string | null
	gadgets: string[]
	pad: string
}

export const START: Ship = { nose: 'bucket', stages: [{ tank: 'barrel', engine: 'holey-can' }], boosters: null, fins: null, gadgets: [], pad: 'dirt' }
export const MOUNTS = 2  // gadget mounts

// what the research so far lets a rocket have
export function capacity(owned: Owned) {
	const stages = Object.keys(owned).map(id => part(id).stats.stages ?? 1)
	return {
		stages: Math.max(1, ...stages),
		boosters: Object.keys(owned).some(id => part(id).slot === 'booster'),
		mounts: MOUNTS,
	}
}

// the new-stage socket: open to a part, locked until more staging is researched, or gone once the
// research has nothing more to give
export function staging(ship: Ship, owned: Owned): 'open' | 'locked' | null {
	if (ship.stages.length < capacity(owned).stages) return 'open'
	return PARTS.some(p => p.slot === 'rig' && !(p.id in owned)) ? 'locked' : null
}

// every socket the ship has now, bottom to top, then beside it
export function sockets(ship: Ship, owned: Owned): string[] {
	const can = capacity(owned)
	const out: string[] = []
	ship.stages.forEach((_, i) => out.push(`s${i}.engine`, `s${i}.tank`))
	if (ship.stages.length < can.stages) out.push('stage')
	out.push('nose', 'fins')
	if (can.boosters) out.push('boosters')
	for (let i = 0; i < can.mounts; i++) out.push(`g${i}`)
	out.push('pad')
	return out
}

// the kinds of part a socket takes
export function takes(socket: string): Slot[] {
	if (socket === 'stage') return ['body', 'engine']
	if (socket.endsWith('.tank')) return ['body']
	if (socket.endsWith('.engine')) return ['engine']
	if (socket.startsWith('g')) return ['extra']
	if (socket === 'boosters') return ['booster']
	if (socket === 'nose' || socket === 'fins' || socket === 'pad') return [socket]
	throw new Error(`ship: no socket "${socket}"`)
}

export const accepts = (socket: string, id: string) => takes(socket).includes(part(id).slot)
// the nose and the pad can be swapped, never left empty
export const removable = (socket: string) => socket !== 'nose' && socket !== 'pad'

// what's in a socket
export function holds(ship: Ship, socket: string): string | null {
	const at = stageOf(socket)
	if (at) return ship.stages[at.index]?.[at.half] ?? null
	if (socket.startsWith('g')) return ship.gadgets[Number(socket.slice(1))] ?? null
	if (socket === 'nose') return ship.nose
	if (socket === 'pad') return ship.pad
	if (socket === 'fins') return ship.fins
	if (socket === 'boosters') return ship.boosters
	return null
}

// the ship with a part in a socket; a gadget moves rather than doubling up
export function place(ship: Ship, socket: string, id: string): Ship {
	if (!accepts(socket, id)) throw new Error(`ship: "${id}" doesn't go in ${socket}`)
	const at = stageOf(socket)
	if (at) return { ...ship, stages: ship.stages.map((s, i) => i === at.index ? { ...s, [at.half]: id } : s) }
	if (socket === 'stage') {
		const half = part(id).slot === 'body' ? 'tank' : 'engine'
		return { ...ship, stages: [...ship.stages, { tank: null, engine: null, [half]: id }] }
	}
	if (socket.startsWith('g')) {
		const i = Number(socket.slice(1))
		const gadgets = ship.gadgets.filter(g => g !== id)
		gadgets.splice(Math.min(i, gadgets.length), ship.gadgets[i] && ship.gadgets[i] !== id ? 1 : 0, id)
		return { ...ship, gadgets: gadgets }
	}
	return { ...ship, [socket]: id }
}

// the ship with a socket emptied: a stage left with neither half goes, unless it's the only one
export function remove(ship: Ship, socket: string): Ship {
	if (!removable(socket)) throw new Error(`ship: the ${socket} can't be left empty`)
	const at = stageOf(socket)
	if (at) {
		const stages = ship.stages.map((s, i) => i === at.index ? { ...s, [at.half]: null } : s)
		const left = stages.filter((s, i) => i !== at.index || s.tank || s.engine || stages.length === 1)
		return { ...ship, stages: left }
	}
	if (socket.startsWith('g')) return { ...ship, gadgets: ship.gadgets.filter((_, i) => i !== Number(socket.slice(1))) }
	return { ...ship, [socket]: null }
}

// every part on the ship, once each
export function fitted(ship: Ship): Set<string> {
	const ids = [ship.nose, ship.boosters, ship.fins, ship.pad, ...ship.gadgets, ...ship.stages.flatMap(s => [s.tank, s.engine])]
	return new Set(ids.filter((id): id is string => id !== null))
}

// where a part would go if it were fitted now: the first socket that takes it, filled or not
export function natural(ship: Ship, owned: Owned, id: string): string | null {
	return sockets(ship, owned).find(s => s !== 'stage' && accepts(s, id)) ?? null
}

// why the ship can't fly as it is, or null
export function refusal(ship: Ship, twr: number): { socket: string | null, reason: string } | null {
	for (const [i, s] of ship.stages.entries()) {
		if (!s.engine) return { socket: `s${i}.engine`, reason: `Stage ${i + 1} needs an engine` }
		if (!s.tank) return { socket: `s${i}.tank`, reason: `Stage ${i + 1} needs a tank` }
	}
	if (twr <= 1) return { socket: null, reason: `Too heavy to lift off: thrust / weight ${twr.toFixed(2)}` }
	return null
}

// how it's drawn: each stage as wide as its tank is drawn, an empty one as wide as the one below
export function build(ship: Ship): Build {
	const stages: Build['stages'] = []
	for (const s of ship.stages) {
		const d = s.tank ? artPart(art(s.tank)).d ?? 5 : stages.at(-1)?.d ?? 5
		stages.push({ tank: s.tank && art(s.tank), engine: s.engine && art(s.engine), d: d })
	}
	return { stages: stages, boosters: ship.boosters && art(ship.boosters), nose: art(ship.nose), fins: ship.fins && art(ship.fins) }
}

// the art a part is drawn with
export function art(id: string) {
	const a = part(id).art
	if (!a) throw new Error(`ship: "${id}" has no art`)
	return a
}

function stageOf(socket: string): { index: number, half: 'tank' | 'engine' } | null {
	const m = /^s(\d+)\.(tank|engine)$/.exec(socket)
	return m ? { index: Number(m[1]), half: m[2] === 'tank' ? 'tank' : 'engine' } : null
}
