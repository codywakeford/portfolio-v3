// A rocket as the player built it: a part in each slot, what that adds up to, and how it's drawn.
import { at, part, type Exhaust, type Slot } from './parts'
import { part as artPart } from '../world/art'
import type { Build } from '../world/art'

export type Loadout = { nose: string, body: string, engine: string, fins: string | null, extras: string[], pad: string }
export type Owned = Record<string, number>  // part id → upgrade level

export const START: Loadout = { nose: 'bucket', body: 'barrel', engine: 'holey-can', fins: null, extras: [], pad: 'dirt' }
export const EXTRAS = 2  // extra slots

// a rocket's whole numbers, in real units
export type Figures = {
	dry: number      // kg
	fuel: number     // kg
	thrust: number   // N
	isp: number      // s
	cd: number
	area: number     // m², the frontal area drag acts on
	turn: number     // °/s
	health: number
	magnet: number   // m
	stable: boolean  // finned: without fins a rocket wobbles off its line
	rail: number     // m the pad's rail holds it straight
	throttle: boolean // a liquid engine: W and S throttle it
	exhaust: Exhaust
	twr: number      // thrust over weight, full
	dv: number       // m/s, ideal
}

const G = 9.81
// with no fins a rocket can still be nudged, barely
const BARE_TURN = 18

export function figures(loadout: Loadout, owned: Owned): Figures {
	const s = (id: string) => at(part(id), owned[id] ?? 0)
	const body = s(loadout.body)
	const engine = s(loadout.engine)
	const nose = s(loadout.nose)
	const fins = loadout.fins ? s(loadout.fins) : null
	const extras = loadout.extras.map(s)
	const pad = s(loadout.pad)
	const dry = body.mass + engine.mass + nose.mass + (fins?.mass ?? 0) + extras.reduce((m, e) => m + e.mass, 0)
	const fuel = body.fuel ?? 0
	const thrust = engine.thrust ?? 0
	const isp = engine.isp ?? 0
	const r = (body.diameter ?? 0.1) / 2
	return {
		dry: dry,
		fuel: fuel,
		thrust: thrust,
		isp: isp,
		cd: (nose.cd ?? 1) + (fins?.cd ?? 0),
		area: Math.PI * r * r,
		turn: fins?.turn ?? BARE_TURN,
		health: (body.health ?? 1) + extras.reduce((h, e) => h + (e.health ?? 0), 0),
		magnet: Math.max(0, ...extras.map(e => e.magnet ?? 0)),
		stable: fins !== null,
		rail: pad.rail ?? 0,
		throttle: engine.throttle ?? false,
		exhaust: engine.exhaust ?? 'smoke',
		twr: thrust / ((dry + fuel) * G),
		dv: isp * G * Math.log((dry + fuel) / dry),
	}
}

// the art a part is drawn with
export function art(id: string) {
	const a = part(id).art
	if (!a) throw new Error(`rocket: "${id}" has no art`)
	return a
}

// the drawing: one stage for now, as wide as its body is drawn (the art's metres are for looks,
// the figures are what flies)
export function build(loadout: Loadout): Build {
	return {
		diameter: artPart(art(loadout.body)).d ?? 5,
		stages: [{ engine: art(loadout.engine), tank: art(loadout.body) }],
		nose: art(loadout.nose),
		fins: loadout.fins ? art(loadout.fins) : null,
	}
}

// a loadout with a part put in its slot
export function fit(loadout: Loadout, id: string): Loadout {
	const p = part(id)
	const slot: Slot = p.slot
	if (slot === 'extra') {
		if (loadout.extras.includes(id)) return loadout
		const extras = [...loadout.extras, id].slice(-EXTRAS)
		return { ...loadout, extras: extras }
	}
	return { ...loadout, [slot]: id }
}
