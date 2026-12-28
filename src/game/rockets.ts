// The rockets, as data: each the frame a rocket flies before its own research upgrades it (fit.ts),
// and the lineage it belongs to. Where each is found is the tree's (tree.ts): the backyard rocket at
// its root, and each lineage's rockets at the tips of research, the kind of research deciding the kind
// of rocket. A lineage is a specialist: the Needle moves, the Brute takes a beating, the Stack goes
// furthest. A rocket with no ship yet is planned: shown in the tree, and not for sale; one whose
// niche is still to be worked out is of the open lineage, a "?". Each needs a pad to fly from: big
// ones the concrete, tall ones the tower, and the tree says so until it's built.
import type { Ship } from './ship'

export type LineageId = 'trunk' | 'needle' | 'brute' | 'stack' | 'open'

export type Lineage = {
	id: LineageId
	name: string
	note: string        // what it's good at, as the tree says it
	color: string       // its part of the tree
}

export type Rocket = {
	id: string
	name: string
	lineage: LineageId
	cost: number
	pad: string         // the pad it needs
	pace: number        // drawn m/s it flies at as it comes: how fast the sky comes at it
	ship: Ship | null   // null: planned, not built yet
	note: string
}

export const LINEAGES: Lineage[] = [
	{ id: 'trunk', name: 'Backyard', note: 'Where everyone starts', color: '#6aa9ff' },
	{ id: 'needle', name: 'Needle', note: 'Slim and quick: the most height for the money, and fragile', color: '#7fe0d0' },
	{ id: 'brute', name: 'Brute', note: 'Steel: takes a beating, flies lower', color: '#ff9a62' },
	{ id: 'stack', name: 'Stack', note: 'Stages: drop what\'s spent, go further than anything', color: '#b9a0ff' },
	{ id: 'open', name: '?', note: 'A rocket to come: what it\'s good at is still to be found', color: '#8a93a8' },
]

// the pad is the player's, whatever they fly (fit.ts): a frame's is only where it starts
const one = (tank: string, engine: string, nose: string, fins: string | null): Ship =>
	({ nose: nose, stages: [{ tank: tank, engine: engine }], boosters: null, fins: fins, fuel: null, gadgets: [], pad: 'dirt', rig: null })

export const ROCKETS: Rocket[] = [
	{ id: 'junk', name: 'Junk rocket', lineage: 'trunk', cost: 0, pad: 'dirt', pace: 44, ship: one('barrel', 'holey-can', 'bucket', null), note: 'A barrel, a can of sugar fuel and a bucket on top. Everything it is can be made better.' },

	// found by the fins: going through air quickly
	{ id: 'dart', name: 'Dart', lineage: 'needle', cost: 3000, pad: 'timber', pace: 68, ship: one('fibreglass', 'composite', 'ogive', 'alu-fins'), note: 'A sounding rocket: a fibreglass needle, all push and little drag.' },
	{ id: 'edge', name: 'Edge', lineage: 'needle', cost: 24_000, pad: 'concrete', pace: 88, ship: one('carbon', 'hydrolox', 'karman', 'carbon-fins'), note: 'Hydrogen in a carbon needle: one stage to the edge of space.' },
	{ id: 'electron', name: 'Black needle', lineage: 'needle', cost: 24_000, pad: 'timber', pace: 92, ship: one('black-carbon', 'nine', 'spike', 'carbon-fins'), note: 'Black carbon and nine swinging engines: it steers by its fire, as hard in thin air as thick.' },

	// found by the airframe: holding together
	{ id: 'can', name: 'Steel can', lineage: 'brute', cost: 3000, pad: 'concrete', pace: 64, ship: one('steel', 'pressure-fed', 'ogive', 'alu-fins'), note: 'Welded steel and a pressure-fed engine: heavy, and it shrugs off a goose.' },
	{ id: 'ironclad', name: 'Ironclad', lineage: 'brute', cost: 26_000, pad: 'concrete', pace: 78, ship: one('iron-hull', 'kerosene', 'iron-ram', 'grid-fins'), note: 'An iron hull and a ram for a nose: steer into what\'s in the sky, and it pays.' },
	{ id: 'steelship', name: 'Steel ship', lineage: 'brute', cost: 26_000, pad: 'tower', pace: 82, ship: one('stainless', 'full-flow', 'ogive', 'flaps'), note: 'Stainless steel and flaps: it falls back, lights again and lands. Bring it home and it pays double.' },

	// found by the boosters: more than one thing burning
	{ id: 'two-step', name: 'Two-step', lineage: 'stack', cost: 3000, pad: 'tower', pace: 64, ship: { nose: 'ogive', stages: [{ tank: 'aluminium', engine: 'composite' }, { tank: 'aluminium', engine: 'composite' }], boosters: 'fireworks', fins: 'alu-fins', fuel: null, gadgets: [], pad: 'dirt', rig: null }, note: 'Two tubes, one on the other: when the first runs dry, it drops and the second lights.' },
	{ id: 'heavy', name: 'Heavy', lineage: 'stack', cost: 28_000, pad: 'tower', pace: 86, ship: { nose: 'fairing', stages: [{ tank: 'steel', engine: 'kerosene' }, { tank: 'carbon', engine: 'hydrolox' }], boosters: 'srb', fins: 'grid-fins', fuel: null, gadgets: [], pad: 'dirt', rig: null }, note: 'Strap-on solids and a hydrogen upper stage: past the airglow line.' },
	{ id: 'moonshot', name: 'Moonshot', lineage: 'stack', cost: 28_000, pad: 'tower', pace: 84, ship: { nose: 'fairing', stages: [{ tank: 'moon-tank', engine: 'kerosene' }, { tank: 'moon-tank', engine: 'hydrolox' }, { tank: 'moon-tank', engine: 'hydrolox' }], boosters: null, fins: 'carbon-fins', fuel: null, gadgets: [], pad: 'dirt', rig: 'moon-rig' }, note: 'Three stages, white and black, and you choose when each goes: the way to the Moon.' },

	// still to come, each at the end of a branch of the backyard: what they're good at is a guess
	{ id: 'swarm', name: 'Swarm', lineage: 'open', cost: 7000, pad: 'concrete', pace: 66, ship: null, note: 'Many small engines: lose one and the rest fly on.' },
	{ id: 'thumper', name: 'Thumper', lineage: 'open', cost: 7000, pad: 'concrete', pace: 66, ship: null, note: 'One huge engine: all push.' },
	{ id: 'torch', name: 'Torch', lineage: 'open', cost: 7000, pad: 'concrete', pace: 66, ship: null, note: 'Solid fuel: an enormous burn, then a long coast.' },
	{ id: 'cruiser', name: 'Cruiser', lineage: 'open', cost: 7000, pad: 'concrete', pace: 66, ship: null, note: 'Liquid fuel: throttled, thrifty, burning a long way up.' },
	{ id: 'drone', name: 'Drone', lineage: 'open', cost: 7000, pad: 'timber', pace: 66, ship: null, note: 'Flies itself: holds its line and slips round what\'s coming.' },
	{ id: 'gunship', name: 'Gunship', lineage: 'open', cost: 7000, pad: 'concrete', pace: 66, ship: null, note: 'Shoots what\'s ahead, and is paid for it.' },
	{ id: 'skipper', name: 'Skipper', lineage: 'open', cost: 7000, pad: 'timber', pace: 66, ship: null, note: 'Dash after dash: through the busiest sky untouched.' },
	{ id: 'hauler', name: 'Hauler', lineage: 'open', cost: 7000, pad: 'concrete', pace: 66, ship: null, note: 'Carries cargo up: slow, and paid on arrival.' },
]

const BY_ID = new Map(ROCKETS.map(r => [r.id, r]))

export function rocket(id: string): Rocket {
	const found = BY_ID.get(id)
	if (!found) throw new Error(`rockets: no rocket "${id}"`)
	return found
}

export const isRocket = (id: string) => BY_ID.has(id)

export function lineage(id: LineageId): Lineage {
	const found = LINEAGES.find(l => l.id === id)
	if (!found) throw new Error(`rockets: no lineage "${id}"`)
	return found
}

// every part a ship is built from, and the staging it needs
export function needs(ship: Ship): string[] {
	const parts = [ship.nose, ship.pad, ship.fins, ship.boosters, ship.fuel, ...ship.gadgets, ...ship.stages.flatMap(s => [s.tank, s.engine])]
	const rigs = ship.rig ? [ship.rig] : ['decoupler', 'third-stage'].slice(0, ship.stages.length - 1)
	return [...new Set([...parts, ...rigs].filter((id): id is string => id !== null))]
}
