// The parts a player can own, as data: each slot's tree, from the junk the game starts with to
// what real rockets fly. A part names its parent in the tree (owning the parent lets you buy it),
// the art it's drawn with, its price, and its stats in real units. Three upgrade levels each raise
// the part's main stat by `step`.

export type Slot = 'nose' | 'body' | 'engine' | 'fins' | 'extra'

export type Stats = {
	mass: number       // kg, dry
	fuel?: number      // kg of propellant it holds (bodies)
	diameter?: number  // m (bodies): what drag acts on
	health?: number    // hits it takes (bodies, shields)
	thrust?: number    // N (engines)
	isp?: number       // s (engines): how far a kilo of propellant goes
	cd?: number        // drag coefficient (noses), or what fins add to it
	turn?: number      // degrees a second the rocket can turn (fins)
	magnet?: number    // m: how far coins are pulled in from
	throttle?: boolean // engines: liquids throttle and shut down; solids burn until they're spent
	exhaust?: Exhaust  // engines: what comes out
}

export type Exhaust = 'smoke' | 'flame' | 'clear'

// what an upgrade level improves, and by how much a level
export type Step = { stat: 'fuel' | 'thrust' | 'cd' | 'turn' | 'magnet' | 'health', by: number }

export type Part = {
	id: string
	name: string
	slot: Slot
	parent: string | null  // null: a root of its slot's tree
	art: string | null     // the rocket art part it's drawn with; extras aren't drawn yet
	cost: number
	stats: Stats
	step: Step
	note: string
}

export const LEVELS = 3

export const PARTS: Part[] = [
	// bodies: what holds the propellant, and what holds you together
	{ id: 'cardboard', name: 'Cardboard tube', slot: 'body', parent: null, art: 'cardboard', cost: 0, stats: { mass: 0.25, fuel: 0.08, diameter: 0.08, health: 1 }, step: { stat: 'fuel', by: 0.15 }, note: 'A postal tube and a lot of tape.' },
	{ id: 'pvc', name: 'Drainpipe', slot: 'body', parent: 'cardboard', art: 'pvc', cost: 150, stats: { mass: 0.4, fuel: 0.2, diameter: 0.1, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Stronger, holds more, weighs more.' },
	{ id: 'aluminium', name: 'Aluminium tube', slot: 'body', parent: 'pvc', art: 'aluminium', cost: 700, stats: { mass: 0.9, fuel: 1.2, diameter: 0.15, health: 3 }, step: { stat: 'fuel', by: 0.15 }, note: 'Light for its strength: the first real airframe.' },
	{ id: 'steel', name: 'Welded steel', slot: 'body', parent: 'aluminium', art: 'steel', cost: 3000, stats: { mass: 4, fuel: 6, diameter: 0.3, health: 6 }, step: { stat: 'fuel', by: 0.15 }, note: 'Heavy, but takes a beating.' },
	{ id: 'carbon', name: 'Carbon composite', slot: 'body', parent: 'aluminium', art: 'carbon', cost: 5000, stats: { mass: 2, fuel: 6, diameter: 0.3, health: 3 }, step: { stat: 'fuel', by: 0.15 }, note: 'Half the mass of steel, half the toughness.' },

	// engines: thrust gets you off the ground, isp gets you far
	{ id: 'candy', name: 'Candy motor', slot: 'engine', parent: null, art: 'candy', cost: 0, stats: { mass: 0.04, thrust: 14, isp: 120, exhaust: 'smoke' }, step: { stat: 'thrust', by: 0.12 }, note: 'Sugar and saltpetre, cooked in a pan.' },
	{ id: 'powder', name: 'Black powder motor', slot: 'engine', parent: 'candy', art: 'powder', cost: 90, stats: { mass: 0.08, thrust: 20, isp: 165, exhaust: 'smoke' }, step: { stat: 'thrust', by: 0.12 }, note: 'Hobby-shop reliable.' },
	{ id: 'composite', name: 'Composite solid', slot: 'engine', parent: 'powder', art: 'solid-nozzle', cost: 500, stats: { mass: 0.15, thrust: 40, isp: 210, exhaust: 'smoke' }, step: { stat: 'thrust', by: 0.12 }, note: 'Rubber-bound perchlorate: what boosters burn.' },
	{ id: 'kerosene', name: 'Kerosene engine', slot: 'engine', parent: 'composite', art: 'kerosene-bell', cost: 3500, stats: { mass: 1, thrust: 150, isp: 310, throttle: true, exhaust: 'flame' }, step: { stat: 'thrust', by: 0.12 }, note: 'Liquid fuel: pumps, a bell, a real plume, and a throttle.' },
	{ id: 'hydrolox', name: 'Hydrogen engine', slot: 'engine', parent: 'composite', art: 'hydrolox-bell', cost: 5500, stats: { mass: 1.2, thrust: 180, isp: 420, throttle: true, exhaust: 'clear' }, step: { stat: 'thrust', by: 0.12 }, note: 'Less push, far more reach.' },

	// noses: how cleanly you cut the air
	{ id: 'cap', name: 'Bottle cap', slot: 'nose', parent: null, art: 'cap', cost: 0, stats: { mass: 0.01, cd: 0.9 }, step: { stat: 'cd', by: -0.06 }, note: 'Flat-faced. The air notices.' },
	{ id: 'cone', name: 'Plastic cone', slot: 'nose', parent: 'cap', art: 'cone', cost: 60, stats: { mass: 0.012, cd: 0.5 }, step: { stat: 'cd', by: -0.06 }, note: 'A pointy end.' },
	{ id: 'ogive', name: 'Ogive', slot: 'nose', parent: 'cone', art: 'ogive', cost: 400, stats: { mass: 0.06, cd: 0.32 }, step: { stat: 'cd', by: -0.06 }, note: 'A curve that pushes the air aside gently.' },
	{ id: 'fairing', name: 'Fairing', slot: 'nose', parent: 'ogive', art: 'fairing', cost: 2000, stats: { mass: 0.5, cd: 0.25 }, step: { stat: 'cd', by: -0.06 }, note: 'Room for a payload, and smooth at speed.' },

	// fins: without them, a rocket wobbles and can barely be steered
	{ id: 'plywood', name: 'Plywood fins', slot: 'fins', parent: null, art: 'plywood', cost: 60, stats: { mass: 0.06, cd: 0.08, turn: 30 }, step: { stat: 'turn', by: 0.15 }, note: 'Glued on. Mostly straight.' },
	{ id: 'alu-fins', name: 'Aluminium fins', slot: 'fins', parent: 'plywood', art: 'fins', cost: 450, stats: { mass: 0.12, cd: 0.05, turn: 50 }, step: { stat: 'turn', by: 0.15 }, note: 'Thin, true and stiff.' },
	{ id: 'grid-fins', name: 'Grid fins', slot: 'fins', parent: 'alu-fins', art: 'grid-fins', cost: 2500, stats: { mass: 0.5, cd: 0.12, turn: 90 }, step: { stat: 'turn', by: 0.15 }, note: 'Steer hard at any speed, at a cost in drag.' },

	// extras: the arcade side
	{ id: 'magnet', name: 'Coin magnet', slot: 'extra', parent: null, art: null, cost: 150, stats: { mass: 0.15, magnet: 6 }, step: { stat: 'magnet', by: 0.3 }, note: 'Coins nearby come to you.' },
	{ id: 'shield', name: 'Bumper', slot: 'extra', parent: null, art: null, cost: 350, stats: { mass: 0.2, health: 1 }, step: { stat: 'health', by: 1 }, note: 'One more knock before it breaks.' },
]

const BY_ID = new Map(PARTS.map(p => [p.id, p]))

export function part(id: string): Part {
	const found = BY_ID.get(id)
	if (!found) throw new Error(`parts: no part "${id}"`)
	return found
}

export function tree(slot: Slot) {
	return PARTS.filter(p => p.slot === slot)
}

// a part's stats at an upgrade level, 0 to LEVELS
export function at(p: Part, level: number): Stats {
	const stats = { ...p.stats }
	const base = stats[p.step.stat]
	if (base !== undefined) stats[p.step.stat] = p.step.stat === 'health' ? base + p.step.by * level : base * (1 + p.step.by * level)
	return stats
}

// what the next level costs: half the part's price a level, and something for the free ones
export function upgradeCost(p: Part, level: number) {
	return Math.round(Math.max(p.cost, 12) * 0.5 * (level + 1))
}
