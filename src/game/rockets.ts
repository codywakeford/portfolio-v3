// The rockets, as data: each the frame a rocket flies before its own research upgrades it (fit.ts),
// and the family it belongs to. The backyard finds one of each family's first rockets, and choosing one
// closes the others until its family's goal is reached; that one finds its family's other two. A family
// has one trick, which every rocket in it plays by (flight/tricks.ts), and one goal, its ending. Each
// needs a pad to fly from: big ones the concrete, tall ones the tower. Their shapes are borrowed from
// real rockets; their names and markings are their own.
import type { Ship } from './ship'

export type LineageId = 'trunk' | 'needle' | 'brute' | 'stack'

// what a family is paid for, and thrown forward by: slipping past things, smashing through them, or
// dropping a stage at the right moment
export type Trick = 'slip' | 'smash' | 'stage'
export type GoalId = 'space' | 'home' | 'moon'

export type Lineage = {
	id: LineageId
	name: string
	note: string        // what it's like to fly, as the tree says it
	gives: string       // and what it gives up
	color: string       // its part of the tree
	trick: Trick | null
	goal: { id: GoalId, name: string, how: string } | null
}

export type Rocket = {
	id: string
	name: string
	lineage: LineageId
	cost: number
	pad: string         // the pad it needs
	pace: number        // drawn m/s it flies at as it comes: how fast the sky comes at it
	ship: Ship
	note: string
}

export const LINEAGES: Lineage[] = [
	{ id: 'trunk', name: 'Backyard', note: 'Where everyone starts', gives: '', color: '#6aa9ff', trick: null, goal: null },
	{ id: 'needle', name: 'The Needle', note: 'Fast. Cut it close: near misses chain, and each one throws you forward', gives: 'Breaks easily', color: '#7fe0d0', trick: 'slip', goal: { id: 'space', name: 'The edge of space', how: 'Take a Needle past 100 km' } },
	{ id: 'brute', name: 'The Brute', note: 'Tough. Aim at things: smash them nose-first for a combo', gives: 'Flies slower', color: '#ff9a62', trick: 'smash', goal: { id: 'home', name: 'There and back', how: 'Land the Steel ship on its own pad' } },
	{ id: 'stack', name: 'The Stack', note: 'Goes furthest. Drop each stage just before it runs dry: a kick, and a knock mended', gives: 'Turns slowly', color: '#b9a0ff', trick: 'stage', goal: { id: 'moon', name: 'The Moon', how: 'Take a Stack all the way to the Moon' } },
]

// the pad is the player's, whatever they fly (fit.ts): a frame's is only where it starts
const one = (tank: string, engine: string, nose: string, fins: string | null): Ship =>
	({ nose: nose, stages: [{ tank: tank, engine: engine }], boosters: null, fins: fins, fuel: null, gadgets: [], pad: 'dirt', rig: null })
const stacked = (n: number, tank: string, engine: string, nose: string, boosters: string | null): Ship =>
	({ nose: nose, stages: Array.from({ length: n }, () => ({ tank: tank, engine: engine })), boosters: boosters, fins: 'stubs', fuel: null, gadgets: [], pad: 'dirt', rig: null })

export const ROCKETS: Rocket[] = [
	{ id: 'junk', name: 'Junk rocket', lineage: 'trunk', cost: 0, pad: 'dirt', pace: 44, ship: one('barrel', 'holey-can', 'bucket', null), note: 'A barrel, a can of sugar fuel and a bucket on top. Everything it is can be made better.' },

	{ id: 'dart', name: 'Dart', lineage: 'needle', cost: 3000, pad: 'timber', pace: 68, ship: one('fibreglass', 'composite', 'ogive', 'alu-fins'), note: 'A sounding rocket: a fibreglass needle, all push and little drag.' },
	{ id: 'electron', name: 'Black needle', lineage: 'needle', cost: 14_000, pad: 'concrete', pace: 90, ship: one('black-carbon', 'nine', 'karman', 'swept'), note: 'Black carbon over nine swinging engines: it steers by its fire, as hard in thin air as thick.' },
	{ id: 'edge', name: 'Edge', lineage: 'needle', cost: 18_000, pad: 'concrete', pace: 88, ship: one('foam', 'hydrolox', 'karman', 'carbon-fins'), note: 'Hydrogen in a foam coat, one stage from the pad to where the sky stops.' },

	{ id: 'can', name: 'Steel can', lineage: 'brute', cost: 3000, pad: 'concrete', pace: 67, ship: one('steel', 'pressure-fed', 'ram', 'alu-fins'), note: 'Welded steel with a battering ram for a nose. Do not go round.' },
	{ id: 'ironclad', name: 'Ironclad', lineage: 'brute', cost: 14_000, pad: 'concrete', pace: 78, ship: one('iron-hull', 'pressure-fed', 'iron-ram', 'grid-fins'), note: 'An iron cone with a hardened point. The sky is full of money, if you hit it hard enough.' },
	{ id: 'steelship', name: 'Steel ship', lineage: 'brute', cost: 18_000, pad: 'tower', pace: 80, ship: one('stainless', 'full-flow', 'steel-nose', 'flaps'), note: 'Stainless steel and flaps: it falls back, lights again and lands. Bring it home and it pays double.' },

	{ id: 'two-step', name: 'Two-step', lineage: 'stack', cost: 3000, pad: 'tower', pace: 64, ship: stacked(2, 'thin-skin', 'composite', 'ogive', null), note: 'Two tubes, one on the other. The art is in letting go of the first.' },
	{ id: 'heavy', name: 'Heavy', lineage: 'stack', cost: 14_000, pad: 'tower', pace: 84, ship: stacked(2, 'core', 'cryo', 'fairing', 'great-solids'), note: 'Two great solids round a cold core. It does not so much launch as leave.' },
	{ id: 'moonshot', name: 'Moonshot', lineage: 'stack', cost: 20_000, pad: 'tower', pace: 84, ship: stacked(3, 'moon-tank', 'great-five', 'escape', null), note: 'Three stages, white and black, and three moments to get right: the way to the Moon.' },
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
