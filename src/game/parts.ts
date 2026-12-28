// The parts a player can research, as data: from the junk the game starts with to what real rockets
// fly, the pads they start from and what's built round them, and the rigging that lets a rocket have
// more stages. A part says the art it's drawn with, its price, and its stats in real units; three
// upgrade levels each raise its main stat by `step`. Where each sits in the research is the tree's
// (tree.ts), and so whose it is: the backyard's fit every rocket, a family's only its own.
import type { Exhaust } from './exhaust'

// rig: research that isn't fitted, but gives the rocket somewhere new to put parts; fuel: what its
// engines burn; site: what's built round the pad
export type Slot = 'nose' | 'body' | 'engine' | 'booster' | 'fins' | 'extra' | 'pad' | 'rig' | 'fuel' | 'site'

export type Stats = {
	mass: number       // kg, dry
	fuel?: number      // kg of propellant it holds (bodies)
	health?: number    // hits it takes (bodies); more it takes (plate: the best one on counts; noses)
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
	crush?: number     // noses: m across, the biggest thing it smashes; anything bigger still hurts
	flap?: number      // × the drag falling belly-first (fins): with flaps it doesn't end when dry, it comes back down
	bells?: number     // engines: how many flames it's drawn with
	pace?: number      // the share more pace
	trick?: number     // the share more its family's trick throws it forward (figures.ts)
	shock?: number     // m round something smashed that everything else goes with it
	window?: number    // the share longer a stage can be dropped cleanly
	legs?: number      // the share harder it can touch down
}

// extras of which only one is fitted at a time: one computer flies it, one defence, one set of jets
export type Group = 'computer' | 'defence' | 'dash'

// what an upgrade level improves, and by how much a level
export type Step = {
	stat: 'fuel' | 'thrust' | 'cd' | 'turn' | 'magnet' | 'grace' | 'rail' | 'radar' | 'response' | 'steady' | 'reach' | 'can' | 'scoop' | 'coins' | 'cover' | 'fill' | 'discount' | 'deflect' | 'recharge' | 'ammo' | 'dash' | 'quick' | 'vector' | 'ram' | 'flap' | 'trick' | 'pace' | 'shock' | 'window' | 'legs'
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
	arts?: string[]    // drawn differently by stage: the art of each, the bottom one first
	group?: Group      // extras: the one of a kind fitted (fit.ts); an extra in none is switched on or off
}

export const LEVELS = 3

export const PARTS: Part[] = [
	// the backyard's: what every rocket can carry
	// bodies: what holds the propellant, and what holds you together
	{ id: 'barrel', name: 'Wooden barrel', slot: 'body', art: 'barrel', cost: 0, stats: { mass: 14, fuel: 7, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'A cider barrel, tarred inside.' },
	{ id: 'drum', name: 'Oil drum', slot: 'body', art: 'drum', cost: 150, stats: { mass: 22, fuel: 13, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Steel, sealed, and holds twice as much.' },
	{ id: 'boiler', name: 'Water tank', slot: 'body', art: 'boiler', cost: 350, stats: { mass: 34, fuel: 28, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Made to hold pressure. Out of someone\'s loft.' },
	{ id: 'aluminium', name: 'Aluminium tube', slot: 'body', art: 'aluminium', cost: 700, stats: { mass: 50, fuel: 67, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Light for its strength: the first real airframe.' },
	// engines: a level adds a fifth more push, which is pace
	{ id: 'holey-can', name: 'Holey can', slot: 'engine', art: 'holey-can', cost: 0, stats: { mass: 2.2, thrust: 780, isp: 120, exhaust: 'sugar' }, step: { stat: 'thrust', by: 0.2 }, note: 'A paint can of sugar fuel, holes punched in the bottom.' },
	{ id: 'bell', name: 'Bell nozzle', slot: 'engine', art: 'bell', cost: 90, stats: { mass: 4.5, thrust: 1120, isp: 165, exhaust: 'sugar' }, step: { stat: 'thrust', by: 0.2 }, note: 'A proper nozzle: the same burn, pushed one way.' },
	{ id: 'composite', name: 'Big motor', slot: 'engine', art: 'solid-nozzle', cost: 900, stats: { mass: 8.4, thrust: 3300, isp: 210, exhaust: 'sugar' }, step: { stat: 'thrust', by: 0.2 }, note: 'One fat motor and one big nozzle: everything in one basket.' },
	// noses: how cleanly it cuts the air
	{ id: 'bucket', name: 'Bucket', slot: 'nose', art: 'bucket', cost: 0, stats: { mass: 0.6, cd: 0.9 }, step: { stat: 'cd', by: -0.06 }, note: 'Upside down. Flat-topped. The air notices.' },
	{ id: 'cone', name: 'Traffic cone', slot: 'nose', art: 'traffic-cone', cost: 60, stats: { mass: 0.7, cd: 0.5 }, step: { stat: 'cd', by: -0.06 }, note: 'Liberated from roadworks. A pointy end.' },
	{ id: 'ogive', name: 'Ogive', slot: 'nose', art: 'ogive', cost: 400, stats: { mass: 3.4, cd: 0.32 }, step: { stat: 'cd', by: -0.06 }, note: 'A curve that pushes the air aside gently.' },
	// fins: without them a rocket topples harder and can barely be steered
	{ id: 'planks', name: 'Nailed planks', slot: 'fins', art: 'planks', cost: 60, stats: { mass: 3.4, cd: 0.08, turn: 30 }, step: { stat: 'turn', by: 0.15 }, note: 'Nailed on. Mostly straight.' },
	{ id: 'alu-fins', name: 'Aluminium fins', slot: 'fins', art: 'fins', cost: 450, stats: { mass: 6.7, cd: 0.05, turn: 50 }, step: { stat: 'turn', by: 0.15 }, note: 'Thin, true and stiff.' },
	// boosters: a pair strapped beside the first stage, each a tank and a motor in one (one booster's stats)
	{ id: 'fireworks', name: 'Fireworks', slot: 'booster', art: 'fireworks', cost: 250, stats: { mass: 1.6, fuel: 2.2, thrust: 380, isp: 115, exhaust: 'powder' }, step: { stat: 'thrust', by: 0.12 }, note: 'Two big ones, gaffer-taped on. A shove off the pad.' },
	{ id: 'bundles', name: 'Firework bundles', slot: 'booster', art: 'bundles', cost: 600, stats: { mass: 3, fuel: 5, thrust: 700, isp: 120, exhaust: 'powder' }, step: { stat: 'thrust', by: 0.12 }, note: 'A fistful each side, wired together.' },
	// rigging: how many stages it can stack
	{ id: 'decoupler', name: 'Decoupler', slot: 'rig', art: null, cost: 400, stats: { mass: 0, stages: 2 }, step: null, note: 'A second stage. Drop the first with Space just before it runs dry, and the next one kicks.' },
	// the computer: how quickly the nose answers
	{ id: 'timer', name: 'Kitchen timer', slot: 'extra', art: null, cost: 80, stats: { mass: 1, response: 1.15 }, step: { stat: 'response', by: 0.05 }, note: 'Wound up and taped on: it knows roughly when.', group: 'computer' },
	{ id: 'board', name: '20 Hz board', slot: 'extra', art: null, cost: 300, stats: { mass: 1.5, response: 1.35 }, step: { stat: 'response', by: 0.05 }, note: 'A hobby board looking twenty times a second.', group: 'computer' },
	{ id: 'radar', name: 'Radar', slot: 'extra', art: null, cost: 120, stats: { mass: 2, radar: 1.2 }, step: { stat: 'radar', by: 0.4 }, note: 'Arrows at the edge for what\'s coming, and further off each level.' },
	// fuel
	{ id: 'powder', name: 'Black powder', slot: 'fuel', art: null, cost: 100, stats: { mass: 0, exhaust: 'powder', burn: 1.08, reach: 1.05 }, step: { stat: 'reach', by: 0.03 }, note: 'Better than sugar: it burns harder and goes further.' },
	{ id: 'cast', name: 'Cast grain', slot: 'fuel', art: null, cost: 450, stats: { mass: 0, exhaust: 'powder', burn: 1.15, reach: 1.12 }, step: { stat: 'reach', by: 0.03 }, note: 'Poured and set, with a star-shaped core: an even burn.' },
	{ id: 'cans', name: 'Bigger cans', slot: 'extra', art: null, cost: 200, stats: { mass: 0, can: 0.25 }, step: { stat: 'can', by: 0.3 }, note: 'The fuel cans in the sky hold more.' },
	// defence: taking the knocks
	{ id: 'shield', name: 'Bumper', slot: 'extra', art: null, cost: 200, stats: { mass: 11, health: 1, grace: 0.4 }, step: { stat: 'grace', by: 0.5 }, note: 'One more knock before it breaks.' },
	{ id: 'springs', name: 'Spring bumper', slot: 'extra', art: null, cost: 600, stats: { mass: 8, health: 1, grace: 0.8 }, step: { stat: 'grace', by: 0.5 }, note: 'One more knock, and longer to get clear after it.' },
	// jets: Q and E dash it sideways, rolling
	{ id: 'vents', name: 'Side vents', slot: 'extra', art: null, cost: 150, stats: { mass: 1, dash: 6, dashes: 1, recharge: 4 }, step: { stat: 'dash', by: 0.25 }, note: 'Holes in the side that puff: Q and E hop it sideways, rolling.', group: 'dash' },
	{ id: 'cold-gas', name: 'Cold gas jets', slot: 'extra', art: null, cost: 600, stats: { mass: 4, dash: 10, dashes: 2, recharge: 3 }, step: { stat: 'recharge', by: -0.15 }, note: 'A bottle of air and four jets: a proper dash, twice over.', group: 'dash' },
	// getting paid
	{ id: 'magnet', name: 'Coin magnet', slot: 'extra', art: null, cost: 150, stats: { mass: 8.4, magnet: 6 }, step: { stat: 'magnet', by: 0.3 }, note: 'Coins nearby come to you.' },
	{ id: 'decals', name: 'Sponsor decals', slot: 'extra', art: null, cost: 400, stats: { mass: 0.5, coins: 0.1 }, step: { stat: 'coins', by: 0.5 }, note: 'Someone pays to be on the side: every coin in the sky is worth more.' },
	{ id: 'insurance', name: 'Insurance', slot: 'extra', art: null, cost: 1200, stats: { mass: 0, cover: 0.2 }, step: { stat: 'cover', by: 0.33 }, note: 'A crash pays more of what the flight earned.' },

	// the Needle's: slim, quick, and paid for cutting it close
	{ id: 'fibreglass', name: 'Fibreglass airframe', slot: 'body', art: 'fibreglass', cost: 1800, stats: { mass: 40, fuel: 100, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Wound glass and epoxy: light, slim, and it cracks.' },
	{ id: 'karman', name: 'Von Kármán nose', slot: 'nose', art: 'karman', cost: 1200, stats: { mass: 2.5, cd: 0.24 }, step: { stat: 'cd', by: -0.04 }, note: 'The least drag for its length: what goes fast through air wears one.' },
	{ id: 'spike', name: 'Needle spike', slot: 'nose', art: 'spike', cost: 2400, stats: { mass: 2.2, cd: 0.2 }, step: { stat: 'cd', by: -0.04 }, note: 'Long and sharp: the air barely knows it\'s there.' },
	{ id: 'hp-solid', name: 'High-power solid', slot: 'engine', art: 'graphite-nozzle', cost: 1600, stats: { mass: 14, thrust: 7800, isp: 225, exhaust: 'perchlorate' }, step: { stat: 'thrust', by: 0.2 }, note: 'A graphite nozzle on a fat grain: enormous push, all at once.' },
	{ id: 'apcp', name: 'Perchlorate', slot: 'fuel', art: null, cost: 1500, stats: { mass: 0, exhaust: 'perchlorate', burn: 1.4, reach: 1.15 }, step: { stat: 'reach', by: 0.03 }, note: 'Rubber-bound perchlorate: enormous push, no going back.' },
	{ id: 'swept', name: 'Swept fins', slot: 'fins', art: 'swept', cost: 1200, stats: { mass: 4.5, cd: 0.04, turn: 62 }, step: { stat: 'turn', by: 0.15 }, note: 'Raked back: quick to turn, quick to fall over.' },
	{ id: 'gyro', name: 'Gyro', slot: 'extra', art: null, cost: 900, stats: { mass: 3, steady: 0.25 }, step: { stat: 'steady', by: 0.25 }, note: 'A spinning wheel that knows which way is up: it holds off the topple.' },
	{ id: 'fast-board', name: '100 Hz computer', slot: 'extra', art: null, cost: 1400, stats: { mass: 2, response: 1.6 }, step: { stat: 'response', by: 0.05 }, note: 'A real flight computer: the nose answers before you\'ve finished asking.', group: 'computer' },
	{ id: 'polish', name: 'Polished skin', slot: 'extra', art: null, cost: 1300, stats: { mass: 0, trick: 0.25 }, step: { stat: 'trick', by: 0.5 }, note: 'Sanded, waxed, sanded again: every near miss throws it forward harder.' },
	{ id: 'rcs', name: 'RCS quads', slot: 'extra', art: null, cost: 2200, stats: { mass: 8, dash: 14, dashes: 3, recharge: 2 }, step: { stat: 'recharge', by: -0.15 }, note: 'Thrusters at every corner: dash after dash.', group: 'dash' },
	{ id: 'wheel', name: 'Reaction wheel', slot: 'extra', art: null, cost: 2600, stats: { mass: 10, quick: 0.3 }, step: { stat: 'quick', by: 0.3 }, note: 'Spins up to roll it back fast: the jets come back sooner.' },
	// the Black needle's: it steers by its fire
	{ id: 'black-carbon', name: 'Black carbon', slot: 'body', art: 'black-carbon', cost: 6000, stats: { mass: 70, fuel: 200, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Thin black carbon: light, slim, and no more armour than paint.' },
	{ id: 'nine', name: 'Nine-engine ring', slot: 'engine', art: 'nine-ring', cost: 6000, stats: { mass: 34, thrust: 10_500, isp: 310, throttle: true, exhaust: 'kerosene', vector: 40, bells: 5 }, step: { stat: 'thrust', by: 0.2 }, note: 'Nine small engines, each swinging: it steers by its fire, as hard in thin air as thick.' },
	{ id: 'battery', name: 'Battery pumps', slot: 'extra', art: null, cost: 5000, stats: { mass: 6, pace: 0.05 }, step: { stat: 'pace', by: 0.5 }, note: 'Electric motors spin the pumps, so no fuel\'s spent turning them: all of it is pace.' },
	{ id: 'vanes', name: 'Jet vanes', slot: 'extra', art: null, cost: 7000, stats: { mass: 3, vector: 15 }, step: { stat: 'vector', by: 0.3 }, note: 'Paddles in the fire: it steers harder while it burns.' },
	// the Edge's: hydrogen, and the edge of space
	{ id: 'foam', name: 'Foam-clad tank', slot: 'body', art: 'foam-tank', cost: 8000, stats: { mass: 80, fuel: 240, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Hydrogen boils at -253 °C, so the tank wears a coat. Nobody painted it: paint weighs.' },
	{ id: 'hydrolox', name: 'Hydrogen engine', slot: 'engine', art: 'hydrolox-bell', cost: 9000, stats: { mass: 60, thrust: 9000, isp: 455, throttle: true, exhaust: 'hydrogen' }, step: { stat: 'thrust', by: 0.2 }, note: 'Less push, far more reach.' },
	{ id: 'aerospike', name: 'Aerospike', slot: 'engine', art: 'aerospike', cost: 16_000, stats: { mass: 70, thrust: 14_000, isp: 470, throttle: true, exhaust: 'hydrogen', bells: 3 }, step: { stat: 'thrust', by: 0.2 }, note: 'A bell turned inside out: the air itself shapes the flame, right all the way up.' },
	{ id: 'carbon-fins', name: 'Carbon fins', slot: 'fins', art: 'carbon-fins', cost: 6000, stats: { mass: 4, cd: 0.04, turn: 74 }, step: { stat: 'turn', by: 0.15 }, note: 'Swept and thin: sharp turns for little drag.' },
	{ id: 'chill', name: 'Deep chill', slot: 'extra', art: null, cost: 9000, stats: { mass: 0, fill: 0.12 }, step: { stat: 'fill', by: 0.4 }, note: 'Colder fuel is denser fuel: more of it in the same tank.' },

	// the Brute's: heavy, and paid for what it goes through
	{ id: 'steel', name: 'Welded steel', slot: 'body', art: 'steel', cost: 1500, stats: { mass: 95, fuel: 100, health: 3 }, step: { stat: 'fuel', by: 0.15 }, note: 'Heavy, but takes a beating: the airways hold no fears.' },
	{ id: 'ram', name: 'Ram nose', slot: 'nose', art: 'ram', cost: 1500, stats: { mass: 14, cd: 0.4, ram: 30, crush: 9.5 }, step: { stat: 'ram', by: 0.2 }, note: 'Blunt steel: birds, drones and balloons met nose-on are smashed and paid for. Go round anything bigger.' },
	{ id: 'pressure-fed', name: 'Pressure-fed engine', slot: 'engine', art: 'pressure-bell', cost: 2200, stats: { mass: 28, thrust: 5200, isp: 250, throttle: true, exhaust: 'kerosene' }, step: { stat: 'thrust', by: 0.2 }, note: 'Kerosene pushed by a bottle of gas: it throttles, so you can ease off and pick your target.' },
	{ id: 'ethanol', name: 'Alcohol and oxygen', slot: 'fuel', art: null, cost: 1500, stats: { mass: 0, exhaust: 'alcohol', burn: 1.05, reach: 1.35 }, step: { stat: 'reach', by: 0.03 }, note: 'What the first big rockets drank: far further, on a pale blue flame.' },
	{ id: 'grid-fins', name: 'Grid fins', slot: 'fins', art: 'grid-fins', cost: 1800, stats: { mass: 28, cd: 0.12, turn: 90 }, step: { stat: 'turn', by: 0.15 }, note: 'Waffle irons on hinges: they steer hard at any speed.' },
	{ id: 'armour', name: 'Armour plate', slot: 'extra', art: null, cost: 1600, stats: { mass: 30, health: 2, grace: 0.6 }, step: { stat: 'grace', by: 0.5 }, note: 'Steel bolted over the tanks: two more knocks, at a price in weight.' },
	{ id: 'bolts', name: 'Bolt heads', slot: 'extra', art: null, cost: 1400, stats: { mass: 6, trick: 0.25 }, step: { stat: 'trick', by: 0.5 }, note: 'Studs all over the nose: every smash throws it forward harder.' },
	{ id: 'deflector', name: 'Front shield', slot: 'extra', art: null, cost: 1200, stats: { mass: 6, deflect: 45 }, step: { stat: 'deflect', by: 0.3 }, note: 'A shield round the shoulders: what the ram misses glances off, costing nothing.', group: 'defence' },
	{ id: 'turret', name: 'Turret', slot: 'extra', art: null, cost: 2400, stats: { mass: 15, ammo: 24, rate: 5 }, step: { stat: 'ammo', by: 0.5 }, note: 'Hold the mouse button to fire at the pointer: what it hits counts as smashed.', group: 'defence' },
	{ id: 'bubble', name: 'Shield bubble', slot: 'extra', art: null, cost: 3200, stats: { mass: 10, charges: 1, recharge: 8 }, step: { stat: 'recharge', by: -0.2 }, note: 'A weak shield all round: takes one knock from anywhere, then charges back up.', group: 'defence' },
	// the Ironclad's: through, not round
	{ id: 'iron-hull', name: 'Iron hull', slot: 'body', art: 'iron-hull', cost: 8000, stats: { mass: 140, fuel: 130, health: 3 }, step: { stat: 'fuel', by: 0.15 }, note: 'Riveted iron, wide at the foot: as tough as they come.' },
	{ id: 'iron-ram', name: 'Iron ram', slot: 'nose', art: 'iron-ram', cost: 8000, stats: { mass: 30, cd: 0.36, ram: 40, crush: 14 }, step: { stat: 'ram', by: 0.2 }, note: 'A hardened point: it goes through aircraft and satellites too. Only the giants still hurt.' },
	{ id: 'reactive', name: 'Reactive plate', slot: 'extra', art: null, cost: 10_000, stats: { mass: 35, health: 3, grace: 0.8 }, step: { stat: 'grace', by: 0.5 }, note: 'Plate that bangs outward when it\'s hit: three more knocks, the most there is.' },
	{ id: 'shock', name: 'Shock collar', slot: 'extra', art: null, cost: 9000, stats: { mass: 12, shock: 22 }, step: { stat: 'shock', by: 0.35 }, note: 'A smash goes off like a thunderclap: everything close by goes with it.' },
	// the Steel ship's: there and back
	{ id: 'stainless', name: 'Stainless steel', slot: 'body', art: 'stainless', cost: 9000, stats: { mass: 160, fuel: 420, health: 3 }, step: { stat: 'fuel', by: 0.15 }, note: 'Stacked steel rings, tiled down one side for the way back.' },
	{ id: 'steel-nose', name: 'Steel nose', slot: 'nose', art: 'steel-nose', cost: 7000, stats: { mass: 24, cd: 0.28, ram: 25, crush: 9.5 }, step: { stat: 'cd', by: -0.06 }, note: 'The hull carried on to a point, with a pair of small flaps to hold it flat.' },
	{ id: 'full-flow', name: 'Methane engine', slot: 'engine', art: 'full-flow-bell', cost: 10_000, stats: { mass: 70, thrust: 16_000, isp: 330, throttle: true, exhaust: 'methane', bells: 3 }, step: { stat: 'thrust', by: 0.2 }, note: 'Three big bells that light again on the way down.' },
	{ id: 'flaps', name: 'Flaps', slot: 'fins', art: 'flaps', cost: 8000, stats: { mass: 30, cd: 0.06, turn: 55, flap: 8 }, step: { stat: 'flap', by: 0.2 }, note: 'Broad hinged flaps: it falls back belly-first, slow enough to steer home and land.' },
	{ id: 'tiles', name: 'Heat tiles', slot: 'extra', art: null, cost: 7000, stats: { mass: 20, health: 2, grace: 0.6 }, step: { stat: 'grace', by: 0.5 }, note: 'Black tiles down the belly: two more knocks, and it comes home in one piece.' },
	{ id: 'legs', name: 'Landing legs', slot: 'extra', art: null, cost: 7000, stats: { mass: 18, legs: 0.3 }, step: { stat: 'legs', by: 0.5 }, note: 'Crushable feet: it can touch down harder and still be standing.' },

	// the Stack's: more than one thing burning, and the timing between them
	{ id: 'thin-skin', name: 'Stretched skin', slot: 'body', art: 'titan-1', cost: 1500, stats: { mass: 50, fuel: 82, health: 2 }, step: { stat: 'fuel', by: 0.15 }, note: 'Metal so thin the fuel\'s own pressure holds it up. One in every stage.', arts: ['titan-1', 'titan-2', 'titan-3'] },
	{ id: 'kerosene', name: 'Kerosene engine', slot: 'engine', art: 'kerosene-bell', cost: 2400, stats: { mass: 40, thrust: 7000, isp: 290, throttle: true, exhaust: 'kerosene', bells: 2 }, step: { stat: 'thrust', by: 0.2 }, note: 'Liquid fuel: pumps, twin bells, a real plume, and a throttle.' },
	{ id: 'hypergolic', name: 'Hydrazine and acid', slot: 'fuel', art: null, cost: 1800, stats: { mass: 0, exhaust: 'hypergolic', burn: 1.2, reach: 1.2 }, step: { stat: 'reach', by: 0.03 }, note: 'Two liquids that light on touching: hard push in a red-brown haze.' },
	{ id: 'hot-ring', name: 'Hot-staging ring', slot: 'extra', art: null, cost: 1300, stats: { mass: 6, trick: 0.25 }, step: { stat: 'trick', by: 0.5 }, note: 'The next stage lights before the last lets go, through a cage: a cleaner drop, a harder kick.' },
	{ id: 'stubs', name: 'Stub fins', slot: 'fins', art: 'stubs', cost: 1500, stats: { mass: 9, cd: 0.04, turn: 64 }, step: { stat: 'turn', by: 0.15 }, note: 'Small, square and far apart: a tall stack needs only a nudge.' },
	{ id: 'fairing', name: 'Fairing', slot: 'nose', art: 'fairing', cost: 2000, stats: { mass: 28, cd: 0.25 }, step: { stat: 'cd', by: -0.06 }, note: 'Room for a payload, and smooth at speed.' },
	{ id: 'scoop', name: 'Fuel scoop', slot: 'extra', art: null, cost: 1100, stats: { mass: 3, scoop: 9 }, step: { stat: 'scoop', by: 0.3 }, note: 'Fuel cans nearby come to you.' },
	{ id: 'srb', name: 'Strap-on solids', slot: 'booster', art: 'srb', cost: 2600, stats: { mass: 25, fuel: 80, thrust: 3500, isp: 200, exhaust: 'perchlorate' }, step: { stat: 'thrust', by: 0.12 }, note: 'Real boosters: they do the heavy lifting, then fall away.' },
	{ id: 'third-stage', name: 'Third stage', slot: 'rig', art: null, cost: 4000, stats: { mass: 0, stages: 3 }, step: null, note: 'Room for one more on top, and one more drop to time.' },
	// the Heavy's: two great solids, and past chemistry
	{ id: 'core', name: 'Cryogenic core', slot: 'body', art: 'core-1', cost: 8000, stats: { mass: 90, fuel: 230, health: 3 }, step: { stat: 'fuel', by: 0.15 }, note: 'One long cold tank, and a small one on top. The solids carry it; it carries on.', arts: ['core-1', 'core-2', 'core-2'] },
	{ id: 'cryo', name: 'Core engine', slot: 'engine', art: 'cryo-bell', cost: 9000, stats: { mass: 60, thrust: 9500, isp: 440, throttle: true, exhaust: 'hydrogen' }, step: { stat: 'thrust', by: 0.2 }, note: 'One hydrogen engine that lights on the pad and never stops.' },
	{ id: 'great-solids', name: 'Great solids', slot: 'booster', art: 'great-solid', cost: 9000, stats: { mass: 60, fuel: 210, thrust: 8200, isp: 230, exhaust: 'perchlorate' }, step: { stat: 'thrust', by: 0.12 }, note: 'Each bigger than the rocket that found them, and nine tenths of the push.' },
	{ id: 'nerva', name: 'Nuclear thermal', slot: 'engine', art: 'nuclear-bell', cost: 40_000, stats: { mass: 70, thrust: 12_000, isp: 550, throttle: true, exhaust: 'nuclear' }, step: { stat: 'thrust', by: 0.2 }, note: 'A reactor heats hydrogen white-hot: past any chemical engine\'s reach.' },
	{ id: 'fusion', name: 'Fusion drive', slot: 'engine', art: 'fusion-ring', cost: 90_000, stats: { mass: 90, thrust: 15_000, isp: 800, throttle: true, exhaust: 'fusion' }, step: { stat: 'thrust', by: 0.2 }, note: 'A star in a magnetic bottle, its plasma let out the back.' },
	{ id: 'antimatter', name: 'Antimatter drive', slot: 'engine', art: 'antimatter-core', cost: 200_000, stats: { mass: 110, thrust: 19_000, isp: 1200, throttle: true, exhaust: 'antimatter' }, step: { stat: 'thrust', by: 0.2 }, note: 'A pinch of antimatter meets matter: the most a rocket can be.' },
	// the Moonshot's: three stages, and the Moon
	{ id: 'moon-tank', name: 'White and black stages', slot: 'body', art: 'moon-1', cost: 9000, stats: { mass: 70, fuel: 230, health: 3 }, step: { stat: 'fuel', by: 0.15 }, note: 'Painted in quarters so the cameras below can see it roll. Each stage narrower than the last.', arts: ['moon-1', 'moon-2', 'moon-3'] },
	{ id: 'great-five', name: 'Five great engines', slot: 'engine', art: 'great-five', cost: 10_000, stats: { mass: 60, thrust: 12_500, isp: 390, throttle: true, exhaust: 'kerosene', bells: 3 }, step: { stat: 'thrust', by: 0.2 }, note: 'Five of the biggest bells there have been under the first stage, and smaller sisters over it.', arts: ['great-five', 'upper-five', 'upper-one'] },
	{ id: 'escape', name: 'Escape tower', slot: 'nose', art: 'escape', cost: 7000, stats: { mass: 20, cd: 0.27, health: 1 }, step: { stat: 'cd', by: -0.06 }, note: 'A small rocket on the big one\'s nose, to pull the crew clear: one more knock.' },
	{ id: 'moon-rig', name: 'Guidance ring', slot: 'extra', art: null, cost: 8000, stats: { mass: 4, window: 0.3 }, step: { stat: 'window', by: 0.5 }, note: 'A computer the width of the rocket, 1969\'s best: longer to call each drop, and still have it clean.' },
	{ id: 'restart', name: 'Restartable engine', slot: 'extra', art: null, cost: 9000, stats: { mass: 4, can: 0.3 }, step: { stat: 'can', by: 0.3 }, note: 'It lights twice: every can caught out there goes further.' },

	// pads: where it starts from. A rail holds it straight until it's clear
	{ id: 'dirt', name: 'Dirt patch', slot: 'pad', art: 'dirt', cost: 0, stats: { mass: 0, rail: 0 }, step: null, note: 'Two bricks on trodden earth.' },
	{ id: 'timber', name: 'Timber stage', slot: 'pad', art: 'timber', cost: 120, stats: { mass: 0, rail: 4 }, step: { stat: 'rail', by: 0.25 }, note: 'A stage with a guide rail: it leaves pointing up.' },
	{ id: 'concrete', name: 'Concrete pad', slot: 'pad', art: 'concrete', cost: 600, stats: { mass: 0, rail: 10 }, step: { stat: 'rail', by: 0.25 }, note: 'A flame trench, floodlights and a longer rail.' },
	{ id: 'tower', name: 'Launch tower', slot: 'pad', art: 'tower', cost: 2500, stats: { mass: 0, rail: 25 }, step: { stat: 'rail', by: 0.25 }, note: 'Seventy metres of steel to hold it true.' },
	// what's built round the pad
	{ id: 'workshop', name: 'Workshop', slot: 'site', art: null, cost: 300, stats: { mass: 0, discount: 0.05 }, step: { stat: 'discount', by: 0.4 }, note: 'A shed with a lathe: everything costs a little less.' },
	{ id: 'depot', name: 'Fuel depot', slot: 'site', art: null, cost: 800, stats: { mass: 0, fill: 0.1 }, step: { stat: 'fill', by: 0.5 }, note: 'Tanks topped up to the brim and then some.' },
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
