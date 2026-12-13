// The parts a player can research, as data: each slot's tree, from the junk the game starts with to
// what real rockets fly, the pads they start from, and the rigging that lets a rocket have more
// stages. A part names its parent in the tree (owning the parent lets you buy it), the art it's drawn
// with, its price, and its stats in real units. Three upgrade levels each raise its main stat by
// `step`. Once owned, a part can be fitted anywhere it fits, as many times as there are sockets.

// rig: research that isn't fitted, but gives the rocket somewhere new to put parts
export type Slot = 'nose' | 'body' | 'engine' | 'booster' | 'fins' | 'extra' | 'pad' | 'rig'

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
	rail?: number      // m (pads): how far a guide rail holds it straight
	stages?: number    // rigging: how many stages a rocket can have
}

export type Exhaust = 'smoke' | 'flame' | 'clear'

// what an upgrade level improves, and by how much a level
export type Step = { stat: 'fuel' | 'thrust' | 'cd' | 'turn' | 'magnet' | 'health' | 'rail', by: number }

export type Part = {
	id: string
	name: string
	slot: Slot
	parent: string | null  // null: a root of its slot's tree
	art: string | null     // the art it's drawn with (a rocket part, or a pad's); extras aren't drawn yet
	cost: number
	stats: Stats
	step: Step | null  // null: nothing to upgrade
	note: string
}

export const LEVELS = 3

export const PARTS: Part[] = [
	// bodies: what holds the propellant, and what holds you together
	{ id: 'barrel', name: 'Wooden barrel', slot: 'body', parent: null, art: 'barrel', cost: 0, stats: { mass: 14, fuel: 4.5, diameter: 0.6, health: 1 }, step: { stat: 'fuel', by: 0.15 }, note: 'A cider barrel, tarred inside.' },
	{ id: 'drum', name: 'Oil drum', slot: 'body', parent: 'barrel', art: 'drum', cost: 150, stats: { mass: 22, fuel: 11, diameter: 0.75, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Steel, sealed, and holds twice as much.' },
	{ id: 'boiler', name: 'Water tank', slot: 'body', parent: 'drum', art: 'boiler', cost: 350, stats: { mass: 34, fuel: 28, diameter: 0.9, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Made to hold pressure. Out of someone\'s loft.' },
	{ id: 'aluminium', name: 'Aluminium tube', slot: 'body', parent: 'boiler', art: 'aluminium', cost: 700, stats: { mass: 50, fuel: 67, diameter: 1.1, health: 3 }, step: { stat: 'fuel', by: 0.15 }, note: 'Light for its strength: the first real airframe.' },
	{ id: 'steel', name: 'Welded steel', slot: 'body', parent: 'aluminium', art: 'steel', cost: 3000, stats: { mass: 224, fuel: 336, diameter: 2.2, health: 6 }, step: { stat: 'fuel', by: 0.15 }, note: 'Heavy, but takes a beating.' },
	{ id: 'carbon', name: 'Carbon composite', slot: 'body', parent: 'aluminium', art: 'carbon', cost: 5000, stats: { mass: 112, fuel: 336, diameter: 2.2, health: 3 }, step: { stat: 'fuel', by: 0.15 }, note: 'Half the mass of steel, half the toughness.' },

	// engines: thrust gets you off the ground, isp gets you far
	{ id: 'holey-can', name: 'Holey can', slot: 'engine', parent: null, art: 'holey-can', cost: 0, stats: { mass: 2.2, thrust: 780, isp: 120, exhaust: 'smoke' }, step: { stat: 'thrust', by: 0.12 }, note: 'A paint can of sugar fuel, holes punched in the bottom.' },
	{ id: 'bell', name: 'Bell nozzle', slot: 'engine', parent: 'holey-can', art: 'bell', cost: 90, stats: { mass: 4.5, thrust: 1120, isp: 165, exhaust: 'smoke' }, step: { stat: 'thrust', by: 0.12 }, note: 'A proper nozzle: the same burn, pushed one way.' },
	{ id: 'composite', name: 'Composite solid', slot: 'engine', parent: 'bell', art: 'solid-nozzle', cost: 500, stats: { mass: 8.4, thrust: 2240, isp: 210, exhaust: 'smoke' }, step: { stat: 'thrust', by: 0.12 }, note: 'Rubber-bound perchlorate: what boosters burn.' },
	{ id: 'kerosene', name: 'Kerosene engine', slot: 'engine', parent: 'composite', art: 'kerosene-bell', cost: 3500, stats: { mass: 56, thrust: 8400, isp: 310, throttle: true, exhaust: 'flame' }, step: { stat: 'thrust', by: 0.12 }, note: 'Liquid fuel: pumps, a bell, a real plume, and a throttle.' },
	{ id: 'hydrolox', name: 'Hydrogen engine', slot: 'engine', parent: 'composite', art: 'hydrolox-bell', cost: 5500, stats: { mass: 67, thrust: 10000, isp: 420, throttle: true, exhaust: 'clear' }, step: { stat: 'thrust', by: 0.12 }, note: 'Less push, far more reach.' },

	// noses: how cleanly you cut the air
	{ id: 'bucket', name: 'Bucket', slot: 'nose', parent: null, art: 'bucket', cost: 0, stats: { mass: 0.6, cd: 0.9 }, step: { stat: 'cd', by: -0.06 }, note: 'Upside down. Flat-topped. The air notices.' },
	{ id: 'cone', name: 'Traffic cone', slot: 'nose', parent: 'bucket', art: 'traffic-cone', cost: 60, stats: { mass: 0.7, cd: 0.5 }, step: { stat: 'cd', by: -0.06 }, note: 'Liberated from roadworks. A pointy end.' },
	{ id: 'ogive', name: 'Ogive', slot: 'nose', parent: 'cone', art: 'ogive', cost: 400, stats: { mass: 3.4, cd: 0.32 }, step: { stat: 'cd', by: -0.06 }, note: 'A curve that pushes the air aside gently.' },
	{ id: 'fairing', name: 'Fairing', slot: 'nose', parent: 'ogive', art: 'fairing', cost: 2000, stats: { mass: 28, cd: 0.25 }, step: { stat: 'cd', by: -0.06 }, note: 'Room for a payload, and smooth at speed.' },

	// boosters: a pair strapped beside the first stage, burning with it from the pad, each a tank
	// and a motor in one (its stats are one booster's)
	{ id: 'fireworks', name: 'Fireworks', slot: 'booster', parent: null, art: 'fireworks', cost: 250, stats: { mass: 1.6, fuel: 2.2, thrust: 380, isp: 115, exhaust: 'smoke' }, step: { stat: 'thrust', by: 0.12 }, note: 'Two big ones, gaffer-taped on. A shove off the pad.' },
	{ id: 'srb', name: 'Strap-on solids', slot: 'booster', parent: 'fireworks', art: 'srb', cost: 1800, stats: { mass: 25, fuel: 80, thrust: 3500, isp: 200, exhaust: 'smoke' }, step: { stat: 'thrust', by: 0.12 }, note: 'Real boosters: they do the heavy lifting, then fall away.' },

	// rigging: a decoupler under each stage above the first, firing when the stage below runs dry
	{ id: 'decoupler', name: 'Decoupler', slot: 'rig', parent: null, art: null, cost: 400, stats: { mass: 0, stages: 2 }, step: null, note: 'A second stage: when the first runs dry it drops away and the next lights.' },
	{ id: 'third-stage', name: 'Third stage', slot: 'rig', parent: 'decoupler', art: null, cost: 3000, stats: { mass: 0, stages: 3 }, step: null, note: 'Room for one more stage on top.' },

	// fins: without them, a rocket wobbles and can barely be steered
	{ id: 'planks', name: 'Nailed planks', slot: 'fins', parent: null, art: 'planks', cost: 60, stats: { mass: 3.4, cd: 0.08, turn: 30 }, step: { stat: 'turn', by: 0.15 }, note: 'Nailed on. Mostly straight.' },
	{ id: 'alu-fins', name: 'Aluminium fins', slot: 'fins', parent: 'planks', art: 'fins', cost: 450, stats: { mass: 6.7, cd: 0.05, turn: 50 }, step: { stat: 'turn', by: 0.15 }, note: 'Thin, true and stiff.' },
	{ id: 'grid-fins', name: 'Grid fins', slot: 'fins', parent: 'alu-fins', art: 'grid-fins', cost: 2500, stats: { mass: 28, cd: 0.12, turn: 90 }, step: { stat: 'turn', by: 0.15 }, note: 'Steer hard at any speed, at a cost in drag.' },

	// extras: the arcade side
	{ id: 'magnet', name: 'Coin magnet', slot: 'extra', parent: null, art: null, cost: 150, stats: { mass: 8.4, magnet: 6 }, step: { stat: 'magnet', by: 0.3 }, note: 'Coins nearby come to you.' },
	{ id: 'shield', name: 'Bumper', slot: 'extra', parent: null, art: null, cost: 350, stats: { mass: 11, health: 1 }, step: { stat: 'health', by: 1 }, note: 'One more knock before it breaks.' },

	// pads: where it starts from. A rail holds it straight until it's clear, so a wobbly rocket
	// gets a clean start; pads weigh nothing, they stay behind
	{ id: 'dirt', name: 'Dirt patch', slot: 'pad', parent: null, art: 'dirt', cost: 0, stats: { mass: 0, rail: 0 }, step: { stat: 'rail', by: 0.25 }, note: 'Two bricks on trodden earth.' },
	{ id: 'timber', name: 'Timber stage', slot: 'pad', parent: 'dirt', art: 'timber', cost: 120, stats: { mass: 0, rail: 4 }, step: { stat: 'rail', by: 0.25 }, note: 'A stage with a guide rail: it leaves pointing up.' },
	{ id: 'concrete', name: 'Concrete pad', slot: 'pad', parent: 'timber', art: 'concrete', cost: 600, stats: { mass: 0, rail: 10 }, step: { stat: 'rail', by: 0.25 }, note: 'A flame trench, floodlights and a longer rail.' },
	{ id: 'tower', name: 'Launch tower', slot: 'pad', parent: 'concrete', art: 'tower', cost: 2500, stats: { mass: 0, rail: 25 }, step: { stat: 'rail', by: 0.25 }, note: 'Seventy metres of steel to hold it true.' },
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
	if (!p.step) return stats
	const base = stats[p.step.stat]
	if (base !== undefined) stats[p.step.stat] = p.step.stat === 'health' ? base + p.step.by * level : base * (1 + p.step.by * level)
	return stats
}

// what the next level costs: half the part's price a level, and something for the free ones
export function upgradeCost(p: Part, level: number) {
	return Math.round(Math.max(p.cost, 12) * 0.5 * (level + 1))
}
