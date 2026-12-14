// The rockets, as data: each the frame a rocket flies before its own research upgrades it (fit.ts),
// and the lineage it belongs to. Where each is found is the tree's (tree.ts): the backyard rocket at
// its root, and each lineage's rockets at the tips of research, the kind of research deciding the kind
// of rocket. A lineage is a specialist: the Needle moves, the Brute takes a beating, the Stack goes
// furthest. A rocket with no ship yet is planned: shown in the tree, and not for sale.
import type { Ship } from './ship'

export type LineageId = 'trunk' | 'needle' | 'brute' | 'stack'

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
	ship: Ship | null   // null: planned, not built yet
	note: string
}

export const LINEAGES: Lineage[] = [
	{ id: 'trunk', name: 'Backyard', note: 'Where everyone starts', color: '#6aa9ff' },
	{ id: 'needle', name: 'Needle', note: 'Slim and quick: the most height for the money, and fragile', color: '#7fe0d0' },
	{ id: 'brute', name: 'Brute', note: 'Steel: takes a beating, flies lower', color: '#ff9a62' },
	{ id: 'stack', name: 'Stack', note: 'Stages: drop what\'s spent, go further than anything', color: '#b9a0ff' },
]

// the pad is the player's, whatever they fly (fit.ts): a frame's is only where it starts
const one = (tank: string, engine: string, nose: string, fins: string | null): Ship =>
	({ nose: nose, stages: [{ tank: tank, engine: engine }], boosters: null, fins: fins, gadgets: [], pad: 'dirt' })

export const ROCKETS: Rocket[] = [
	{ id: 'junk', name: 'Junk rocket', lineage: 'trunk', cost: 0, ship: one('barrel', 'holey-can', 'bucket', null), note: 'A barrel, a can of sugar fuel and a bucket on top. Everything it is can be made better.' },

	// found by the nose: going through air cleanly
	{ id: 'dart', name: 'Dart', lineage: 'needle', cost: 6500, ship: one('fibreglass', 'composite', 'ogive', 'alu-fins'), note: 'A sounding rocket: a fibreglass needle, all push and little drag.' },
	{ id: 'edge', name: 'Edge', lineage: 'needle', cost: 38_000, ship: one('carbon', 'hydrolox', 'karman', 'carbon-fins'), note: 'Hydrogen in a carbon needle: one stage to the edge of space.' },
	{ id: 'electron', name: 'Black needle', lineage: 'needle', cost: 40_000, ship: null, note: 'Black carbon and nine little engines: the quickest thing in the sky, and the nimblest.' },

	// found by the airframe: holding together
	{ id: 'can', name: 'Steel can', lineage: 'brute', cost: 6000, ship: one('steel', 'pressure-fed', 'ogive', 'alu-fins'), note: 'Welded steel and a pressure-fed engine: heavy, and it shrugs off a goose.' },
	{ id: 'ironclad', name: 'Ironclad', lineage: 'brute', cost: 80_000, ship: null, note: 'Armour plate and a ram for a nose: it ploughs through anything in the sky.' },
	{ id: 'steelship', name: 'Steel ship', lineage: 'brute', cost: 80_000, ship: null, note: 'Smooth steel and flaps: the biggest thing that flies.' },

	// found by the boosters: more than one thing burning
	{ id: 'two-step', name: 'Two-step', lineage: 'stack', cost: 6000, ship: { nose: 'ogive', stages: [{ tank: 'aluminium', engine: 'composite' }, { tank: 'aluminium', engine: 'composite' }], boosters: 'fireworks', fins: 'alu-fins', gadgets: [], pad: 'dirt' }, note: 'Two tubes, one on the other: when the first runs dry, it drops and the second lights.' },
	{ id: 'heavy', name: 'Heavy', lineage: 'stack', cost: 26_000, ship: { nose: 'fairing', stages: [{ tank: 'steel', engine: 'kerosene' }, { tank: 'carbon', engine: 'hydrolox' }], boosters: 'srb', fins: 'grid-fins', gadgets: [], pad: 'dirt' }, note: 'Strap-on solids and a hydrogen upper stage: past the airglow line.' },
	{ id: 'moonshot', name: 'Moonshot', lineage: 'stack', cost: 30_000, ship: null, note: 'Three stages, white and black: the way to the Moon.' },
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
	const parts = [ship.nose, ship.pad, ship.fins, ship.boosters, ...ship.gadgets, ...ship.stages.flatMap(s => [s.tank, s.engine])]
	const rigs = ['decoupler', 'third-stage'].slice(0, ship.stages.length - 1)
	return [...new Set([...parts, ...rigs].filter((id): id is string => id !== null))]
}
