// A rocket as its parts: stages from the bottom up (a tank and an engine each), a pair of boosters,
// fins, a nose, the fuel its engines burn, gadgets (and what's built round the pad) and the pad. A rocket's is its frame as its research fits it
// (fit.ts). Its places are named as the art's pieces are ('s0.tank', 's1.engine', 'nose', 'fins', 'boosters').
import { part } from './parts'
import { GEAR, part as artPart, type Build } from '../world/art'

export type ShipStage = { tank: string | null, engine: string | null }

export type Ship = {
	nose: string
	stages: ShipStage[]       // the bottom one first
	boosters: string | null
	fins: string | null
	fuel: string | null       // null: the sugar the junk rocket starts on
	gadgets: string[]         // extras, and what's built round the pad
	pad: string
	rig: string | null         // the rigging that gave it its stages, if any
}

// why the ship can't fly as it is, or null
export function refusal(ship: Ship): { socket: string | null, reason: string } | null {
	for (const [i, s] of ship.stages.entries()) {
		if (!s.engine) return { socket: `s${i}.engine`, reason: `Stage ${i + 1} needs an engine` }
		if (!s.tank) return { socket: `s${i}.tank`, reason: `Stage ${i + 1} needs a tank` }
	}
	return null
}

// how it's drawn: each stage as wide as its tank is drawn, an empty one as wide as the one below
export function build(ship: Ship): Build {
	const stages: Build['stages'] = []
	for (const [i, s] of ship.stages.entries()) {
		const d = s.tank ? artPart(art(s.tank, i)).d ?? 5 : stages.at(-1)?.d ?? 5
		stages.push({ tank: s.tank && art(s.tank, i), engine: s.engine && art(s.engine, i), d: d })
	}
	return { stages: stages, boosters: ship.boosters && art(ship.boosters), nose: art(ship.nose), fins: ship.fins && art(ship.fins), gear: ship.gadgets.filter(id => id in GEAR) }
}

// the art a part is drawn with, which for some is the stage's it's in
export function art(id: string, stage = 0) {
	const p = part(id)
	const a = p.arts ? p.arts[Math.min(stage, p.arts.length - 1)] : p.art
	if (!a) throw new Error(`ship: "${id}" has no art`)
	return a
}
