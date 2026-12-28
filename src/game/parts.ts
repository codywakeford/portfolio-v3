// The parts a player can research, as data: from the junk the game starts with to what real rockets
// fly, the pads they start from and what's built round them, and the rigging that lets a rocket have
// more stages. A part says the art it's drawn with, its price, and its stats in real units; three
// upgrade levels each raise its main stat by `step`. Where each sits in the research is the tree's
// (tree.ts). A planned part is shown in the tree as coming: what it does isn't built yet.
import type { Exhaust } from './exhaust'

// rig: research that isn't fitted, but gives the rocket somewhere new to put parts; fuel: what its
// engines burn; site: what's built round the pad
export type Slot = 'nose' | 'body' | 'engine' | 'booster' | 'fins' | 'extra' | 'pad' | 'rig' | 'fuel' | 'site'

export type Stats = {
	mass: number       // kg, dry
	fuel?: number      // kg of propellant it holds (bodies)
	diameter?: number  // m (bodies): what drag acts on
	health?: number    // hits it takes (bodies); more it takes (plate: the best one on counts)
	grace?: number     // s more nothing can hit it after something has (plate)
	thrust?: number    // N (engines)
	isp?: number       // s (engines): how far a kilo of propellant goes
	cd?: number        // drag coefficient (noses), or what fins add to it
	turn?: number      // degrees a second the rocket can turn (fins)
	magnet?: number    // m: how far coins are pulled in from
	radar?: number     // screens ahead what's coming is warned of (gadgets)
	throttle?: boolean // engines and fuels: liquids throttle and shut down; solids burn until they're spent
	exhaust?: Exhaust  // engines: what comes out
	rail?: number      // m (pads): how far a guide rail holds it straight
	stages?: number    // rigging: how many stages a rocket can have
	response?: number  // × how quickly the nose answers (computers)
	steady?: number    // the share of the topple a gyro holds off
	burn?: number      // × every engine's thrust (fuels)
	reach?: number     // × every engine's isp (fuels)
	can?: number       // the share more a fuel can gives
	scoop?: number     // m: how far fuel cans are pulled in from
	coins?: number     // the share more each coin in the sky pays
	cover?: number     // the share of a crash's lost pay given back
	fill?: number      // the share more fuel the tanks start with (site)
	discount?: number  // the share off every price (site)
	deflect?: number   // degrees either side of the nose a knock glances off, costing nothing (deflector)
	charges?: number   // knocks a shield bubble takes before it's down
	recharge?: number  // s for a shield bubble to come back up
	ammo?: number      // shots a turret has a flight
	rate?: number      // shots a second it fires
	dash?: number      // m a dash (Q, E) moves it sideways (jets)
	dashes?: number    // dashes it holds; each comes back after its recharge
	quick?: number     // the share off the jets' recharge (a reaction wheel)
	vector?: number    // °/s more turn while burning, from engines that swing (engines); and the path follows the nose at any height
	ram?: number       // degrees either side of the nose what's met is smashed aside, costing no hull (noses)
	flap?: number      // × the drag falling belly-first (fins): with flaps it doesn't end when dry, it comes back down
	manual?: boolean   // rigging: a stage that runs dry waits for Space to drop it and light the next
}

// extras of which only one is fitted at a time: one computer flies it, one defence, one set of jets
export type Group = 'computer' | 'defence' | 'dash'

// what an upgrade level improves, and by how much a level
export type Step = {
	stat: 'fuel' | 'thrust' | 'cd' | 'turn' | 'magnet' | 'grace' | 'rail' | 'radar' | 'response' | 'steady' | 'reach' | 'can' | 'scoop' | 'coins' | 'cover' | 'fill' | 'discount' | 'deflect' | 'recharge' | 'ammo' | 'dash' | 'quick' | 'vector' | 'ram' | 'flap'
	by: number
}

export type Part = {
	id: string
	name: string
	slot: Slot
	art: string | null     // the art it's drawn with (a rocket part, or a pad's); the rest are symbols
	cost: number
	stats: Stats
	step: Step | null  // null: nothing to upgrade
	note: string
	planned?: true     // coming: in the tree, not yet for sale
	group?: Group      // extras: the one of a kind fitted (fit.ts); an extra in none is switched on or off
}

export const LEVELS = 3

export const PARTS: Part[] = [
	// bodies: what holds the propellant, and what holds you together
	{ id: 'barrel', name: 'Wooden barrel', slot: 'body', art: 'barrel', cost: 0, stats: { mass: 14, fuel: 7, diameter: 0.6, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'A cider barrel, tarred inside.' },
	{ id: 'drum', name: 'Oil drum', slot: 'body', art: 'drum', cost: 150, stats: { mass: 22, fuel: 13, diameter: 0.75, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Steel, sealed, and holds twice as much.' },
	{ id: 'boiler', name: 'Water tank', slot: 'body', art: 'boiler', cost: 350, stats: { mass: 34, fuel: 28, diameter: 0.9, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Made to hold pressure. Out of someone\'s loft.' },
	{ id: 'plating', name: 'Bolted plating', slot: 'extra', art: null, cost: 900, stats: { mass: 20, health: 2, grace: 0.4 }, step: { stat: 'grace', by: 0.5 }, note: 'Scrap steel bolted round the tank: two more knocks, and it turns like it. The way to the Brute.' },
	{ id: 'repair', name: 'Repair kit', slot: 'extra', art: null, cost: 400, stats: { mass: 2 }, step: null, note: 'Wrenches in the sky mend a hull point.', planned: true },
	{ id: 'aluminium', name: 'Aluminium tube', slot: 'body', art: 'aluminium', cost: 700, stats: { mass: 50, fuel: 67, diameter: 1.1, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Light for its strength: the first real airframe.' },
	// past aluminium, light and fragile (the Needle's) or heavy and tough (the Brute's). A tank here is
	// slender for its mass, so it cuts the air: what makes bigger rockets go higher, not just more fuel
	{ id: 'fibreglass', name: 'Fibreglass airframe', slot: 'body', art: 'fibreglass', cost: 1800, stats: { mass: 40, fuel: 100, diameter: 0.7, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Wound glass and epoxy: light, slim, and it cracks.' },
	{ id: 'steel', name: 'Welded steel', slot: 'body', art: 'steel', cost: 1500, stats: { mass: 95, fuel: 100, diameter: 0.8, health: 3 }, step: { stat: 'fuel', by: 0.15 }, note: 'Heavy, but takes a beating: the airways hold no fears.' },
	{ id: 'carbon', name: 'Carbon composite', slot: 'body', art: 'carbon', cost: 8000, stats: { mass: 80, fuel: 240, diameter: 0.8, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Stiff, light and big: what reaches the edge of space.' },
	// the second tier's own: each brought by its rocket, its trick in it
	{ id: 'black-carbon', name: 'Black carbon', slot: 'body', art: 'black-carbon', cost: 9000, stats: { mass: 70, fuel: 200, diameter: 0.7, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Thin black carbon: light, slim, and no more armour than paint.' },
	{ id: 'iron-hull', name: 'Iron hull', slot: 'body', art: 'iron-hull', cost: 12_000, stats: { mass: 140, fuel: 130, diameter: 0.9, health: 3 }, step: { stat: 'fuel', by: 0.15 }, note: 'Riveted iron plate: as tough as they come, and it turns like it.' },
	{ id: 'stainless', name: 'Stainless steel', slot: 'body', art: 'stainless', cost: 14_000, stats: { mass: 160, fuel: 420, diameter: 0.9, health: 3 }, step: { stat: 'fuel', by: 0.15 }, note: 'Stacked steel rings, tiled down one side for the way back.' },
	{ id: 'moon-tank', name: 'White and black stage', slot: 'body', art: 'moon-tank', cost: 10_000, stats: { mass: 70, fuel: 210, diameter: 0.8, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Painted in quarters so the cameras below can see it roll. One in every stage.' },

	// engines: thrust gets you off the ground, isp gets you far. A level adds a fifth more push, more
// than a tank's level adds fuel, so an engine kept up keeps up
	{ id: 'holey-can', name: 'Holey can', slot: 'engine', art: 'holey-can', cost: 0, stats: { mass: 2.2, thrust: 780, isp: 120, exhaust: 'sugar' }, step: { stat: 'thrust', by: 0.2 }, note: 'A paint can of sugar fuel, holes punched in the bottom.' },
	{ id: 'bell', name: 'Bell nozzle', slot: 'engine', art: 'bell', cost: 90, stats: { mass: 4.5, thrust: 1120, isp: 165, exhaust: 'sugar' }, step: { stat: 'thrust', by: 0.2 }, note: 'A proper nozzle: the same burn, pushed one way.' },
	// past the bell: one big engine, or many small ones
	{ id: 'composite', name: 'Big motor', slot: 'engine', art: 'solid-nozzle', cost: 900, stats: { mass: 8.4, thrust: 3300, isp: 210, exhaust: 'sugar' }, step: { stat: 'thrust', by: 0.2 }, note: 'One fat motor and one big nozzle: everything in one basket.' },
	// TEMP(2026-12-14): drawn as the graphite nozzle until the cluster has its own art
	{ id: 'cluster', name: 'Engine cluster', slot: 'engine', art: 'graphite-nozzle', cost: 900, stats: { mass: 9, thrust: 3000, isp: 200, exhaust: 'sugar' }, step: { stat: 'thrust', by: 0.2 }, note: 'Seven little motors in a ring: less push than one big one, and they keep going.' },
	// past the composite, a solid that hits hard and can't be eased off, or a liquid that throttles
	{ id: 'hp-solid', name: 'High-power solid', slot: 'engine', art: 'graphite-nozzle', cost: 1600, stats: { mass: 14, thrust: 7800, isp: 225, exhaust: 'perchlorate' }, step: { stat: 'thrust', by: 0.2 }, note: 'A graphite nozzle on a fat grain: enormous push, all at once.' },
	{ id: 'pressure-fed', name: 'Pressure-fed engine', slot: 'engine', art: 'pressure-bell', cost: 2200, stats: { mass: 28, thrust: 5200, isp: 250, throttle: true, exhaust: 'kerosene' }, step: { stat: 'thrust', by: 0.2 }, note: 'Kerosene pushed by a bottle of gas: it throttles, so you can ease off where the air is thick.' },
	{ id: 'kerosene', name: 'Kerosene engine', slot: 'engine', art: 'kerosene-bell', cost: 6000, stats: { mass: 56, thrust: 8400, isp: 310, throttle: true, exhaust: 'kerosene' }, step: { stat: 'thrust', by: 0.2 }, note: 'Liquid fuel: pumps, a bell, a real plume, and a throttle.' },
	{ id: 'hydrolox', name: 'Hydrogen engine', slot: 'engine', art: 'hydrolox-bell', cost: 12000, stats: { mass: 60, thrust: 9000, isp: 455, throttle: true, exhaust: 'hydrogen' }, step: { stat: 'thrust', by: 0.2 }, note: 'Less push, far more reach.' },
	{ id: 'nine', name: 'Nine-engine ring', slot: 'engine', art: 'nine-ring', cost: 9000, stats: { mass: 34, thrust: 10_500, isp: 310, throttle: true, exhaust: 'kerosene', vector: 40 }, step: { stat: 'thrust', by: 0.2 }, note: 'Nine small engines, each swinging: it steers by its fire, as hard in thin air as thick.' },
	{ id: 'full-flow', name: 'Methane engine', slot: 'engine', art: 'full-flow-bell', cost: 14_000, stats: { mass: 70, thrust: 16_000, isp: 330, throttle: true, exhaust: 'methane' }, step: { stat: 'thrust', by: 0.2 }, note: 'Three big bells that light again on the way down.' },
	// past chemistry: what they push out isn't burnt, so the fitted fuel doesn't touch them
	{ id: 'nerva', name: 'Nuclear thermal', slot: 'engine', art: 'nuclear-bell', cost: 60_000, stats: { mass: 70, thrust: 11_000, isp: 550, throttle: true, exhaust: 'nuclear' }, step: { stat: 'thrust', by: 0.2 }, note: 'A reactor heats hydrogen white-hot: past any chemical engine\'s reach.' },
	{ id: 'fusion', name: 'Fusion drive', slot: 'engine', art: 'fusion-ring', cost: 150_000, stats: { mass: 90, thrust: 14_000, isp: 800, throttle: true, exhaust: 'fusion' }, step: { stat: 'thrust', by: 0.2 }, note: 'A star in a magnetic bottle, its plasma let out the back.' },
	{ id: 'antimatter', name: 'Antimatter drive', slot: 'engine', art: 'antimatter-core', cost: 400_000, stats: { mass: 110, thrust: 18_000, isp: 1200, throttle: true, exhaust: 'antimatter' }, step: { stat: 'thrust', by: 0.2 }, note: 'A pinch of antimatter meets matter: the most a rocket can be.' },

	// noses: how cleanly you cut the air
	{ id: 'bucket', name: 'Bucket', slot: 'nose', art: 'bucket', cost: 0, stats: { mass: 0.6, cd: 0.9 }, step: { stat: 'cd', by: -0.06 }, note: 'Upside down. Flat-topped. The air notices.' },
	{ id: 'cone', name: 'Traffic cone', slot: 'nose', art: 'traffic-cone', cost: 60, stats: { mass: 0.7, cd: 0.5 }, step: { stat: 'cd', by: -0.06 }, note: 'Liberated from roadworks. A pointy end.' },
	{ id: 'ogive', name: 'Ogive', slot: 'nose', art: 'ogive', cost: 400, stats: { mass: 3.4, cd: 0.32 }, step: { stat: 'cd', by: -0.06 }, note: 'A curve that pushes the air aside gently.' },
	{ id: 'karman', name: 'Von Kármán nose', slot: 'nose', art: 'karman', cost: 1200, stats: { mass: 2.5, cd: 0.24 }, step: { stat: 'cd', by: -0.04 }, note: 'The least drag for its length: what goes fast through air wears one.' },
	// past the ogive: the least drag, or a nose to hit things with
	// TEMP(2026-12-14): the spike is drawn as the Kármán until it has art
	{ id: 'spike', name: 'Needle spike', slot: 'nose', art: 'karman', cost: 1200, stats: { mass: 2.2, cd: 0.25 }, step: { stat: 'cd', by: -0.04 }, note: 'Long and sharp: the air barely knows it\'s there.' },
	{ id: 'ram', name: 'Ram nose', slot: 'nose', art: 'ram', cost: 1500, stats: { mass: 14, cd: 0.4, ram: 20 }, step: { stat: 'ram', by: 0.25 }, note: 'Blunt steel: what it meets nose-on is knocked aside and paid for, costing no hull.' },
	{ id: 'iron-ram', name: 'Iron ram', slot: 'nose', art: 'iron-ram', cost: 12_000, stats: { mass: 30, cd: 0.36, ram: 35 }, step: { stat: 'ram', by: 0.2 }, note: 'A hardened wedge: anything it meets nose-on is smashed aside and pays, at a little speed.' },
	{ id: 'lander', name: 'Lander', slot: 'nose', art: 'lander', cost: 40_000, stats: { mass: 40, cd: 0.3 }, step: null, note: 'Legs, a little engine and room for one: to touch down on the Moon.', planned: true },
	{ id: 'fairing', name: 'Fairing', slot: 'nose', art: 'fairing', cost: 2000, stats: { mass: 28, cd: 0.25 }, step: { stat: 'cd', by: -0.06 }, note: 'Room for a payload, and smooth at speed.' },

	// boosters: a pair strapped beside the first stage, burning with it from the pad, each a tank
	// and a motor in one (its stats are one booster's)
	{ id: 'fireworks', name: 'Fireworks', slot: 'booster', art: 'fireworks', cost: 250, stats: { mass: 1.6, fuel: 2.2, thrust: 380, isp: 115, exhaust: 'powder' }, step: { stat: 'thrust', by: 0.12 }, note: 'Two big ones, gaffer-taped on. A shove off the pad.' },
	// TEMP(2026-12-14): bundles are drawn as fireworks until they have art
	{ id: 'bundles', name: 'Firework bundles', slot: 'booster', art: 'fireworks', cost: 600, stats: { mass: 3, fuel: 5, thrust: 700, isp: 120, exhaust: 'powder' }, step: { stat: 'thrust', by: 0.12 }, note: 'A fistful each side, wired together.' },
	{ id: 'pairs', name: 'More pairs', slot: 'extra', art: null, cost: 1500, stats: { mass: 0 }, step: null, note: 'Another pair strapped on, and another.', planned: true },
	{ id: 'kick', name: 'Separation kick', slot: 'extra', art: null, cost: 300, stats: { mass: 0 }, step: null, note: 'Boosters push off as they go: a shove up.', planned: true },
	{ id: 'srb', name: 'Strap-on solids', slot: 'booster', art: 'srb', cost: 1800, stats: { mass: 25, fuel: 80, thrust: 3500, isp: 200, exhaust: 'perchlorate' }, step: { stat: 'thrust', by: 0.12 }, note: 'Real boosters: they do the heavy lifting, then fall away.' },

	// rigging: a decoupler under each stage above the first, firing when the stage below runs dry
	{ id: 'decoupler', name: 'Decoupler', slot: 'rig', art: null, cost: 400, stats: { mass: 0, stages: 2 }, step: null, note: 'A second stage: when the first runs dry it drops away and the next lights.' },
	{ id: 'third-stage', name: 'Third stage', slot: 'rig', art: null, cost: 3000, stats: { mass: 0, stages: 3 }, step: null, note: 'Room for one more stage on top.' },
	{ id: 'moon-rig', name: 'Stage by hand', slot: 'rig', art: null, cost: 4000, stats: { mass: 0, stages: 3, manual: true }, step: null, note: 'Three stages, and each waits for you: Space drops it and lights the next, so you choose when.' },

	// fins: without them, a rocket topples harder and can barely be steered
	{ id: 'planks', name: 'Nailed planks', slot: 'fins', art: 'planks', cost: 60, stats: { mass: 3.4, cd: 0.08, turn: 30 }, step: { stat: 'turn', by: 0.15 }, note: 'Nailed on. Mostly straight.' },
	{ id: 'alu-fins', name: 'Aluminium fins', slot: 'fins', art: 'fins', cost: 450, stats: { mass: 6.7, cd: 0.05, turn: 50 }, step: { stat: 'turn', by: 0.15 }, note: 'Thin, true and stiff.' },
	// TEMP(2026-12-14): swept fins are drawn as carbon fins until they have art
	{ id: 'swept', name: 'Swept fins', slot: 'fins', art: 'carbon-fins', cost: 1200, stats: { mass: 4.5, cd: 0.04, turn: 60 }, step: { stat: 'turn', by: 0.15 }, note: 'Raked back: quick to turn, quick to fall over. The way to the Dart.' },
	{ id: 'carbon-fins', name: 'Carbon fins', slot: 'fins', art: 'carbon-fins', cost: 1400, stats: { mass: 4, cd: 0.04, turn: 70 }, step: { stat: 'turn', by: 0.15 }, note: 'Swept and thin: sharp turns for little drag.' },
	{ id: 'grid-fins', name: 'Grid fins', slot: 'fins', art: 'grid-fins', cost: 1500, stats: { mass: 28, cd: 0.12, turn: 90 }, step: { stat: 'turn', by: 0.15 }, note: 'Steer hard at any speed, at a cost in drag.' },
	{ id: 'flaps', name: 'Flaps', slot: 'fins', art: 'flaps', cost: 12_000, stats: { mass: 30, cd: 0.06, turn: 55, flap: 8 }, step: { stat: 'flap', by: 0.2 }, note: 'Broad hinged flaps: it falls back belly-first, slow enough to steer home and land.' },

	// the computer: how quickly the nose answers, and holding it up
	{ id: 'timer', name: 'Kitchen timer', slot: 'extra', art: null, cost: 80, stats: { mass: 1, response: 1.15 }, step: { stat: 'response', by: 0.05 }, note: 'Wound up and taped on: it knows roughly when.', group: 'computer' },
	{ id: 'board', name: '20 Hz board', slot: 'extra', art: null, cost: 300, stats: { mass: 1.5, response: 1.35 }, step: { stat: 'response', by: 0.05 }, note: 'A hobby board looking twenty times a second.', group: 'computer' },
	{ id: 'gyro', name: 'Gyro', slot: 'extra', art: null, cost: 500, stats: { mass: 3, steady: 0.25 }, step: { stat: 'steady', by: 0.25 }, note: 'A spinning wheel that knows which way is up: it holds off the topple.' },
	{ id: 'fast-board', name: '100 Hz computer', slot: 'extra', art: null, cost: 900, stats: { mass: 2, response: 1.6 }, step: { stat: 'response', by: 0.05 }, note: 'A real flight computer: the nose answers before you\'ve finished asking.', group: 'computer' },
	{ id: 'autopilot', name: 'Autopilot', slot: 'extra', art: null, cost: 2000, stats: { mass: 4 }, step: null, note: 'Flies itself: holds the line and nudges round what\'s coming.', planned: true, group: 'computer' },
	{ id: 'radar', name: 'Radar', slot: 'extra', art: null, cost: 120, stats: { mass: 2, radar: 1.2 }, step: { stat: 'radar', by: 0.4 }, note: 'Arrows at the edge for what\'s coming, and further off each level: fast rockets need the time to dodge.' },

	// fuel: what the engines burn, the rocket's whatever it flies
	{ id: 'powder', name: 'Black powder', slot: 'fuel', art: null, cost: 100, stats: { mass: 0, exhaust: 'powder', burn: 1.08, reach: 1.05 }, step: { stat: 'reach', by: 0.03 }, note: 'Better than sugar: it burns harder and goes further.' },
	{ id: 'cast', name: 'Cast grain', slot: 'fuel', art: null, cost: 450, stats: { mass: 0, burn: 1.15, reach: 1.12 }, step: { stat: 'reach', by: 0.03 }, note: 'Poured and set, with a star-shaped core: an even burn.' },
	{ id: 'cans', name: 'Bigger cans', slot: 'extra', art: null, cost: 200, stats: { mass: 0, can: 0.25 }, step: { stat: 'can', by: 0.3 }, note: 'The fuel cans in the sky hold more.' },
	{ id: 'scoop', name: 'Fuel scoop', slot: 'extra', art: null, cost: 500, stats: { mass: 3, scoop: 6 }, step: { stat: 'scoop', by: 0.3 }, note: 'Fuel cans nearby come to you.' },
	// past the cast grain: a solid that hits hard, or a liquid that throttles
	{ id: 'apcp', name: 'Perchlorate', slot: 'fuel', art: null, cost: 1500, stats: { mass: 0, exhaust: 'perchlorate', burn: 1.4, reach: 1.15 }, step: { stat: 'reach', by: 0.03 }, note: 'Rubber-bound perchlorate: enormous push, no going back.' },
	{ id: 'ethanol', name: 'Alcohol and oxygen', slot: 'fuel', art: null, cost: 1500, stats: { mass: 0, exhaust: 'alcohol', burn: 0.95, reach: 1.35, throttle: true }, step: { stat: 'reach', by: 0.03 }, note: 'A liquid: less push, far further, and every engine throttles.' },
	{ id: 'hypergolic', name: 'Hydrazine and acid', slot: 'fuel', art: null, cost: 2500, stats: { mass: 0, exhaust: 'hypergolic', burn: 1.2, reach: 1.2, throttle: true }, step: { stat: 'reach', by: 0.03 }, note: 'Two liquids that light on touching: hard push, a red-brown haze, and every engine throttles.' },
	{ id: 'methane', name: 'Methane and oxygen', slot: 'fuel', art: null, cost: 5000, stats: { mass: 0, exhaust: 'methane', burn: 1.05, reach: 1.45, throttle: true }, step: { stat: 'reach', by: 0.03 }, note: 'Clean and blue: the furthest a chemical rocket goes.' },

	// defence: taking the knocks
	{ id: 'shield', name: 'Bumper', slot: 'extra', art: null, cost: 200, stats: { mass: 11, health: 1, grace: 0.4 }, step: { stat: 'grace', by: 0.5 }, note: 'One more knock before it breaks.' },
	{ id: 'springs', name: 'Spring bumper', slot: 'extra', art: null, cost: 600, stats: { mass: 8, health: 1, grace: 0.8 }, step: { stat: 'grace', by: 0.5 }, note: 'One more knock, and longer to get clear after it.' },
	// past the springs, one of three ways to live with what's in the sky; only one is fitted at a time
	{ id: 'deflector', name: 'Front shield', slot: 'extra', art: null, cost: 900, stats: { mass: 6, deflect: 30 }, step: { stat: 'deflect', by: 0.3 }, note: 'A strong shield over the nose: whatever it meets head-on glances off, costing nothing, every time. Nothing from the side. Fly straight at it.', group: 'defence' },
	{ id: 'turret', name: 'Turret', slot: 'extra', art: null, cost: 2000, stats: { mass: 15, ammo: 24, rate: 5 }, step: { stat: 'ammo', by: 0.5 }, note: 'Hold the mouse button to fire at the pointer: what it hits is knocked clear.', group: 'defence' },
	{ id: 'bubble', name: 'Shield bubble', slot: 'extra', art: null, cost: 2000, stats: { mass: 10, charges: 1, recharge: 8 }, step: { stat: 'recharge', by: -0.2 }, note: 'A weak shield all round: takes one knock from anywhere, then charges back up.', group: 'defence' },
	{ id: 'armour', name: 'Armour plate', slot: 'extra', art: null, cost: 700, stats: { mass: 30, health: 2, grace: 0.6 }, step: { stat: 'grace', by: 0.5 }, note: 'Steel bolted over the tanks: two more knocks, at a price in weight.' },
	{ id: 'reactive', name: 'Reactive plate', slot: 'extra', art: null, cost: 15_000, stats: { mass: 35, health: 3, grace: 0.8 }, step: { stat: 'grace', by: 0.5 }, note: 'Plate that bangs outward when it\'s hit: three more knocks, the most there is.' },
	{ id: 'tiles', name: 'Heat tiles', slot: 'extra', art: null, cost: 9000, stats: { mass: 20, health: 2, grace: 0.6 }, step: { stat: 'grace', by: 0.5 }, note: 'Black tiles down the belly: two more knocks, and it comes home in one piece.' },

	// manoeuvring: Q and E dash it sideways, rolling
	{ id: 'vents', name: 'Side vents', slot: 'extra', art: null, cost: 150, stats: { mass: 1, dash: 6, dashes: 1, recharge: 4 }, step: { stat: 'dash', by: 0.25 }, note: 'Holes in the side that puff: Q and E hop it sideways, rolling.', group: 'dash' },
	{ id: 'cold-gas', name: 'Cold gas jets', slot: 'extra', art: null, cost: 600, stats: { mass: 4, dash: 10, dashes: 2, recharge: 3 }, step: { stat: 'recharge', by: -0.15 }, note: 'A bottle of air and four jets: a proper dash, twice over.', group: 'dash' },
	{ id: 'rcs', name: 'RCS quads', slot: 'extra', art: null, cost: 1800, stats: { mass: 8, dash: 14, dashes: 3, recharge: 2 }, step: { stat: 'recharge', by: -0.15 }, note: 'Thrusters at every corner: dash after dash.', group: 'dash' },
	{ id: 'wheel', name: 'Reaction wheel', slot: 'extra', art: null, cost: 1800, stats: { mass: 10, quick: 0.3 }, step: { stat: 'quick', by: 0.3 }, note: 'Spins up to roll it back fast: the jets come back sooner.' },
	{ id: 'vanes', name: 'Jet vanes', slot: 'extra', art: null, cost: 11_000, stats: { mass: 3, vector: 15 }, step: { stat: 'vector', by: 0.3 }, note: 'Paddles in the fire: any engine steers harder while it burns.' },

	// economy: getting paid
	{ id: 'magnet', name: 'Coin magnet', slot: 'extra', art: null, cost: 150, stats: { mass: 8.4, magnet: 6 }, step: { stat: 'magnet', by: 0.3 }, note: 'Coins nearby come to you.' },
	{ id: 'decals', name: 'Sponsor decals', slot: 'extra', art: null, cost: 400, stats: { mass: 0.5, coins: 0.1 }, step: { stat: 'coins', by: 0.5 }, note: 'Someone pays to be on the side: every coin in the sky is worth more.' },
	{ id: 'salvage', name: 'Salvage', slot: 'extra', art: null, cost: 600, stats: { mass: 0 }, step: null, note: 'Spent stages are found and sold.', planned: true },
	{ id: 'cargo', name: 'Cargo bay', slot: 'extra', art: null, cost: 2000, stats: { mass: 20 }, step: null, note: 'Carry something up for someone: it pays on arrival.', planned: true },
	{ id: 'insurance', name: 'Insurance', slot: 'extra', art: null, cost: 1200, stats: { mass: 0, cover: 0.2 }, step: { stat: 'cover', by: 0.33 }, note: 'A crash pays more of what the flight earned.' },

	// pads: where it starts from. A rail holds it straight until it's clear, so a wobbly rocket
	// gets a clean start; pads weigh nothing, they stay behind
	{ id: 'dirt', name: 'Dirt patch', slot: 'pad', art: 'dirt', cost: 0, stats: { mass: 0, rail: 0 }, step: { stat: 'rail', by: 0.25 }, note: 'Two bricks on trodden earth.' },
	{ id: 'timber', name: 'Timber stage', slot: 'pad', art: 'timber', cost: 120, stats: { mass: 0, rail: 4 }, step: { stat: 'rail', by: 0.25 }, note: 'A stage with a guide rail: it leaves pointing up.' },
	{ id: 'concrete', name: 'Concrete pad', slot: 'pad', art: 'concrete', cost: 600, stats: { mass: 0, rail: 10 }, step: { stat: 'rail', by: 0.25 }, note: 'A flame trench, floodlights and a longer rail.' },
	{ id: 'tower', name: 'Launch tower', slot: 'pad', art: 'tower', cost: 2500, stats: { mass: 0, rail: 25 }, step: { stat: 'rail', by: 0.25 }, note: 'Seventy metres of steel to hold it true.' },
	// what's built round the pad
	{ id: 'workshop', name: 'Workshop', slot: 'site', art: null, cost: 300, stats: { mass: 0, discount: 0.05 }, step: { stat: 'discount', by: 0.4 }, note: 'A shed with a lathe: everything costs a little less.' },
	{ id: 'depot', name: 'Fuel depot', slot: 'site', art: null, cost: 800, stats: { mass: 0, fill: 0.1 }, step: { stat: 'fill', by: 0.5 }, note: 'Tanks topped up to the brim and then some.' },
	{ id: 'trench', name: 'Flame trench', slot: 'site', art: null, cost: 1500, stats: { mass: 0 }, step: null, note: 'The blast goes down and away: a kick off the pad.', planned: true },
	{ id: 'comms', name: 'Comms dish', slot: 'site', art: null, cost: 3000, stats: { mass: 0 }, step: null, note: 'Talks to the rocket: the start of mission control.', planned: true },
]

const BY_ID = new Map(PARTS.map(p => [p.id, p]))

export function part(id: string): Part {
	const found = BY_ID.get(id)
	if (!found) throw new Error(`parts: no part "${id}"`)
	return found
}

// a part's stats at an upgrade level, 0 to LEVELS
export function at(p: Part, level: number): Stats {
	const stats = { ...p.stats }
	if (!p.step) return stats
	const base = stats[p.step.stat]
	if (base !== undefined) stats[p.step.stat] = base * (1 + p.step.by * level)
	return stats
}

// what the next level costs: a third or so of the part's price, more each level, and something for the free ones
export function upgradeCost(p: Part, level: number) {
	return Math.round(Math.max(p.cost, 12) * 0.3 * (level + 1))
}
