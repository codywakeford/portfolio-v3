// What a ship adds up to: each stage's burn, the boosters', what rides on top, and how it steers. Its
// pace is its rocket's own, lifted by what its engines, fuel and nose better its frame's by, and never
// lowered by weight; weight costs it turning, and how long its fuel lasts. An empty half of a stage counts as nothing, so a ship being put
// together still has figures to compare.
import type { Feel, Laws } from './tune'
import { at, part } from './parts'
import { EXHAUST, type Exhaust } from './exhaust'
import { full, mass } from './flight/stack'
import { lineage, rocket, type Trick } from './rockets'
import type { Ship } from './ship'

export type Owned = Record<string, number>  // part id → upgrade level

// one thing that burns: a stage, or the pair of boosters
// engines: how many it carries; bells: how many flames it's drawn with; burns: s it lasts flat out; pace:
// drawn m/s it flies at, low down (the boosters': × what they add while they burn)
export type Burn = { dry: number, fuel: number, thrust: number, isp: number, throttle: boolean, exhaust: Exhaust, engines: number, bells: number, burns: number, pace: number }

export type Figures = {
	stages: Burn[]          // the bottom one first; fins count in the first's dry mass
	boosters: Burn | null   // both of the pair
	top: number             // kg that rides to the end: the nose and the gadgets
	turn: number            // °/s
	health: number
	grace: number           // s nothing can hit it after something has
	magnet: number          // m
	radar: number           // screens ahead things are warned of: 0, no radar, no warning
	stable: boolean         // finned: fins hold its line in the air, and cost less to fly
	lean: number            // rad/s it topples to one side at its strongest, less what a gyro holds off
	response: number        // × how quickly the nose answers: the computer
	coins: number           // × what each coin in the sky pays
	cover: number           // the share of a crash's lost pay given back
	can: number             // × what a fuel can gives
	scoop: number           // m fuel cans are pulled in from
	deflect: number         // rad either side of the nose a knock glances off (0: no deflector)
	bubble: { charges: number, recharge: number } | null  // a shield bubble: knocks it takes, s to come back up
	turret: { ammo: number, rate: number } | null         // a turret: shots a flight, a second
	dash: { reach: number, dashes: number, recharge: number } | null  // jets: m a dash moves it, dashes held, s each takes to come back
	rail: number            // m the pad's rail holds it straight
	vector: number          // °/s more turn while burning, its path following the nose at any height (0: fins only)
	ram: number             // rad either side of the nose what's met is smashed aside (0: no ram)
	crush: number           // m: the biggest thing it smashes
	flap: number            // × drag falling belly-first; above 0 it comes back down to land rather than ending dry
	trick: Trick | null     // its family's: what throws it forward besides a clean staging
	gain: number            // × how far a trick throws it
	shock: number           // m round something smashed that everything else goes with it
	window: number          // the share of a stage's fuel left, at the end, in which dropping it is clean
	soft: number            // × how hard it can touch down
	throttle: boolean       // some stage throttles
	mass: number            // kg on the pad
	fuel: number            // kg, every tank
	pace: number            // drawn m/s off the pad, once its boosters are gone
	burn: number            // s, every stage's
	legs: number[]          // s of it each stage gives
}

const BARE_TURN = 38        // °/s with no fins: it can be held up, and just about dodge
const NIMBLE = 30           // °/s any fins turn it before their own
const GRACE = 1.6           // s nothing can hit it after something has, before its plate's
const LASTS = { by: 1.9, over: 0.6 }     // a stage's burn: its fuel's push over the weight it lifts, in s, flattened
const BETTER = { engine: 0.12, nose: 0.15, boosters: 0.25 }  // how much of an improvement on its frame's reaches its pace
const STAGED = 0.08         // more pace each stage dropped
const WINDOW = 0.14          // of its fuel: the last of a stage, in which dropping it is clean
const HEFT = { by: 0.2, least: 0.75, most: 1.15 }  // how much of its weight against its frame's reaches its turning

// a frame's dry weight, as it comes
function bare(ship: Ship) {
	const kg = (id: string | null) => id ? part(id).stats.mass : 0
	return kg(ship.nose) + kg(ship.fins) + ship.stages.reduce((m, s, i) => m + kg(s.tank) + kg(s.engine) * (ship.stages.length - i), 0)
}

// rocket: whose frame it's measured against; laws: the world's; feel: the rocket's own, multipliers on
// what its parts give
export function figures(ship: Ship, owned: Owned, opts: { rocket: string, laws: Laws, feel: Feel }): Figures {
	const k = opts.feel
	const own = rocket(opts.rocket)
	const frame = own.ship
	const s = (id: string) => at(part(id), owned[id] ?? 0)
	const nose = s(ship.nose)
	const fins = ship.fins ? s(ship.fins) : null
	const gadgets = ship.gadgets.map(s)
	const fuel = ship.fuel ? s(ship.fuel) : null
	const sum = (stat: 'fill' | 'coins' | 'cover' | 'can' | 'quick' | 'pace' | 'trick' | 'window' | 'legs') => gadgets.reduce((a, g) => a + (g[stat] ?? 0), 0)
	const pad = s(ship.pad)
	const tanks = ship.stages.map(st => st.tank ? s(st.tank) : null)
	// a stage carries an engine for each stage it lifts, itself included: the bottom of two has two, so
	// it lifts the whole stack as well as the top one lifts itself
	const stages: Burn[] = ship.stages.map((st, i) => {
		const tank = tanks[i]
		const engine = st.engine ? s(st.engine) : null
		const engines = ship.stages.length - i
		// a better fuel lifts any chemical engine; only the backyard's solids change colour with it, as a
		// liquid engine is built for its own. One past chemistry pushes out what it pushes out
		const own: Exhaust = engine?.exhaust ?? 'sugar'
		const fed = EXHAUST[own].chemical ? fuel : null
		return {
			dry: ((tank?.mass ?? 0) + (engine?.mass ?? 0) * engines + (i === 0 ? fins?.mass ?? 0 : 0)),
			fuel: (tank?.fuel ?? 0) * (1 + sum('fill')),
			thrust: (engine?.thrust ?? 0) * engines * (fed?.burn ?? 1),
			isp: (engine?.isp ?? 0) * (fed?.reach ?? 1),
			throttle: (engine?.throttle ?? false) || (fed?.throttle ?? false),
			exhaust: own === 'sugar' ? fed?.exhaust ?? own : own,
			engines: engines,
			bells: engine?.bells ?? 1,
			burns: 0,
			pace: 0,
		}
	})
	const b = ship.boosters ? s(ship.boosters) : null
	const boosters: Burn | null = b ? { dry: b.mass * 2, fuel: (b.fuel ?? 0) * 2, thrust: (b.thrust ?? 0) * 2, isp: b.isp ?? 0, throttle: false, exhaust: b.exhaust ?? 'powder', engines: 1, bells: 1, burns: 0, pace: 1 } : null
	const base = {
		stages: stages,
		boosters: boosters,
		top: (nose.mass + gadgets.reduce((m, g) => m + g.mass, 0)),
		turn: (fins ? NIMBLE + (fins.turn ?? 0) : BARE_TURN) * k.turn,
		// the best plate it has on, not all of them: a ship is one to six knocks from the end
		health: Math.max(1, ...tanks.map(t => t?.health ?? 1)) + Math.max(0, ...gadgets.map(g => g.health ?? 0)) + (nose.health ?? 0),
		grace: GRACE + Math.max(0, ...gadgets.map(g => g.grace ?? 0)),
		magnet: Math.max(0, ...gadgets.map(g => g.magnet ?? 0)),
		radar: Math.max(0, ...gadgets.map(g => g.radar ?? 0)),
		stable: fins !== null,
		lean: (fins ? opts.laws.steady : opts.laws.lean) * k.lean * Math.PI / 180 * (1 - Math.min(1, Math.max(0, ...gadgets.map(g => g.steady ?? 0)))),
		response: Math.max(1, ...gadgets.map(g => g.response ?? 1)),
		coins: 1 + sum('coins'),
		cover: Math.min(0.5, sum('cover')),
		can: 1 + sum('can'),
		scoop: Math.max(0, ...gadgets.map(g => g.scoop ?? 0)),
		// defence is one of a kind (fit.ts), so the first that has it is the one
		deflect: Math.max(0, ...gadgets.map(g => g.deflect ?? 0)) * Math.PI / 180,
		bubble: gadgets.filter(g => g.charges).map(g => ({ charges: g.charges ?? 0, recharge: g.recharge ?? 0 }))[0] ?? null,
		turret: gadgets.filter(g => g.ammo).map(g => ({ ammo: Math.round(g.ammo ?? 0), rate: g.rate ?? 0 }))[0] ?? null,
		// the jets are one of a kind too; a reaction wheel brings them back sooner
		dash: gadgets.filter(g => g.dash).map(g => ({ reach: g.dash ?? 0, dashes: g.dashes ?? 0, recharge: (g.recharge ?? 0) * (1 - Math.min(0.9, sum('quick'))) }))[0] ?? null,
		rail: pad.rail ?? 0,
		// engines that swing (the best of any stage's), and vanes in the fire of any
		vector: Math.max(0, ...ship.stages.map(st => st.engine ? s(st.engine).vector ?? 0 : 0)) + gadgets.reduce((v, g) => v + (g.vector ?? 0), 0),
		ram: (nose.ram ?? 0) * Math.PI / 180,
		crush: nose.crush ?? 0,
		flap: fins?.flap ?? 0,
		trick: lineage(own.lineage).trick,
		gain: 1 + sum('trick'),
		shock: Math.max(0, ...gadgets.map(g => g.shock ?? 0)),
		window: WINDOW * (1 + sum('window')),
		soft: 1 + sum('legs'),
		throttle: stages.some(st => st.throttle),
	}
	// how long each stage lasts: what its fuel can push against the weight it's lit under
	const lasts = (burn: Burn, kg: number) => LASTS.by * (burn.fuel * burn.isp / Math.max(1, kg)) ** LASTS.over * k.burn
	const drag = (n: { cd?: number }, f: { cd?: number } | null) => (n.cd ?? 1) + (f?.cd ?? 0)
	const slim = (drag(part(frame.nose).stats, frame.fins ? part(frame.fins).stats : null) / drag(nose, fins)) ** BETTER.nose
	stages.forEach((st, i) => {
		if (!st.fuel || !st.isp) return
		st.burns = lasts(st, mass(base, { stage: i, fuel: st.fuel, boost: 0, strapped: false }))
		const engine = frame.stages[Math.min(i, frame.stages.length - 1)].engine
		const was = engine ? part(engine).stats.thrust ?? 0 : 0
		const push = was > 0 ? Math.max(1, st.thrust / st.engines / was) ** BETTER.engine : 1
		st.pace = own.pace * k.pace * push * slim * (1 + STAGED * i) * (1 + sum('pace'))
	})
	if (boosters && stages[0]) {
		boosters.burns = Math.max(2, lasts(boosters, boosters.dry + boosters.fuel) * 0.4)
		boosters.pace = ((stages[0].thrust + boosters.thrust) / Math.max(1, stages[0].thrust)) ** BETTER.boosters
	}
	const weight = mass(base, full(base))
	const dry = weight - stages.reduce((f, st) => f + st.fuel, 0) - (boosters?.fuel ?? 0)
	const legs = stages.map(st => st.burns)
	return {
		...base,
		turn: base.turn * Math.min(HEFT.most, Math.max(HEFT.least, (bare(frame) / dry) ** HEFT.by)),
		mass: weight,
		fuel: stages.reduce((f, st) => f + st.fuel, 0) + (boosters?.fuel ?? 0),
		pace: stages[0]?.pace ?? 0,
		burn: legs.reduce((a, l) => a + l, 0),
		legs: legs,
	}
}
