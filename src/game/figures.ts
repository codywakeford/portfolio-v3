// What a ship adds up to, in real units: each stage's burn, the boosters', what rides on top, how it
// meets the air and how it steers. An empty half of a stage counts as nothing, so a ship being put
// together still has figures to compare.
import type { Feel, Laws } from './tune'
import { at, part } from './parts'
import { EXHAUST, type Exhaust } from './exhaust'
import { full, mass, vacuum } from './flight/stack'
import type { Ship } from './ship'

export type Owned = Record<string, number>  // part id → upgrade level

// one thing that burns: a stage, or the pair of boosters
// engines: how many nozzles it burns through, each with its own flame
export type Burn = { dry: number, fuel: number, thrust: number, isp: number, throttle: boolean, exhaust: Exhaust, engines: number }

export type Figures = {
	stages: Burn[]          // the bottom one first; fins count in the first's dry mass
	boosters: Burn | null   // both of the pair
	top: number             // kg that rides to the end: the nose and the gadgets
	cd: number
	area: number            // m², the frontal area drag acts on
	turn: number            // °/s
	health: number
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
	flap: number            // × drag falling belly-first; above 0 it comes back down to land rather than ending dry
	manual: boolean         // stages wait for Space to drop
	throttle: boolean       // some stage throttles
	mass: number            // kg on the pad
	fuel: number            // kg, every tank
	thrust: number          // N off the pad: the first stage and the boosters
	twr: number             // thrust over weight on the pad
	dv: number              // m/s, ideal
	legs: number[]          // m/s of it each stage gives (the boosters' in the first)
}

// with no fins a rocket can still be nudged, barely
const BARE_TURN = 18

// laws: the world's; feel: the rocket's own, multipliers on what its parts give
export function figures(ship: Ship, owned: Owned, opts: { laws: Laws, feel: Feel }): Figures {
	const k = opts.feel
	const s = (id: string) => at(part(id), owned[id] ?? 0)
	const nose = s(ship.nose)
	const fins = ship.fins ? s(ship.fins) : null
	const gadgets = ship.gadgets.map(s)
	const fuel = ship.fuel ? s(ship.fuel) : null
	const sum = (stat: 'fill' | 'coins' | 'cover' | 'can' | 'quick') => gadgets.reduce((a, g) => a + (g[stat] ?? 0), 0)
	const pad = s(ship.pad)
	const tanks = ship.stages.map(st => st.tank ? s(st.tank) : null)
	// a stage carries an engine for each stage it lifts, itself included: the bottom of two has two, so
	// it lifts the whole stack as well as the top one lifts itself
	const stages: Burn[] = ship.stages.map((st, i) => {
		const tank = tanks[i]
		const engine = st.engine ? s(st.engine) : null
		const engines = ship.stages.length - i
		// the fitted fuel is what a chemical engine burns; one past chemistry pushes out its own
		const own: Exhaust = engine?.exhaust ?? 'sugar'
		const fed = EXHAUST[own].chemical ? fuel : null
		return {
			dry: ((tank?.mass ?? 0) + (engine?.mass ?? 0) * engines + (i === 0 ? fins?.mass ?? 0 : 0)) * k.mass,
			fuel: (tank?.fuel ?? 0) * (1 + sum('fill')),
			thrust: (engine?.thrust ?? 0) * engines * (fed?.burn ?? 1) * k.thrust,
			isp: (engine?.isp ?? 0) * (fed?.reach ?? 1),
			throttle: (engine?.throttle ?? false) || (fed?.throttle ?? false),
			exhaust: fed?.exhaust ?? own,
			engines: engines,
		}
	})
	const b = ship.boosters ? s(ship.boosters) : null
	const boosters: Burn | null = b ? { dry: b.mass * 2 * k.mass, fuel: (b.fuel ?? 0) * 2, thrust: (b.thrust ?? 0) * 2 * k.thrust, isp: b.isp ?? 0, throttle: false, exhaust: b.exhaust ?? 'powder', engines: 1 } : null
	const r = Math.max(0.05, ...tanks.map(t => (t?.diameter ?? 0) / 2))
	const br = b ? (b.diameter ?? 0.3) / 2 : 0
	const base = {
		stages: stages,
		boosters: boosters,
		top: (nose.mass + gadgets.reduce((m, g) => m + g.mass, 0)) * k.mass,
		cd: ((nose.cd ?? 1) + (fins?.cd ?? 0)) * k.drag,
		area: Math.PI * (r * r + 2 * br * br),
		turn: (fins?.turn ?? BARE_TURN) * k.turn,
		health: Math.max(1, ...tanks.map(t => t?.health ?? 1)) + gadgets.reduce((h, g) => h + (g.health ?? 0), 0),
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
		flap: fins?.flap ?? 0,
		manual: ship.rig ? part(ship.rig).stats.manual ?? false : false,
		throttle: stages.some(st => st.throttle),
	}
	const weight = mass(base, full(base))
	const thrust = (stages[0]?.thrust ?? 0) + (boosters?.thrust ?? 0)
	const legs = vacuum(base)
	return {
		...base,
		mass: weight,
		fuel: stages.reduce((f, st) => f + st.fuel, 0) + (boosters?.fuel ?? 0),
		thrust: thrust,
		twr: thrust / (weight * opts.laws.gravity),
		dv: legs.reduce((a, l) => a + l, 0),
		legs: legs,
	}
}
