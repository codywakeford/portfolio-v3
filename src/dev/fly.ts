// Dev only: a rocket from the art catalogue as a ship the game can fly, each piece of art matched to
// the part drawn with it; null when some piece has no part yet (it's art only).
import { PARTS } from '../game/parts'
import type { Ship } from '../game/ship'
import type { Build } from '../world/art'

export function shipOf(build: Build, pad: string): Ship | null {
	const part = (art: string | null, slot: string) => art === null ? null : PARTS.find(p => p.art === art && p.slot === slot)?.id
	const stages = build.stages.map(s => ({ tank: part(s.tank, 'body'), engine: part(s.engine, 'engine') }))
	const nose = part(build.nose, 'nose')
	const fins = part(build.fins, 'fins')
	const boosters = part(build.boosters, 'booster')
	if (!nose || [fins, boosters, ...stages.flatMap(s => [s.tank, s.engine])].includes(undefined)) return null
	return {
		nose: nose,
		stages: stages.map(s => ({ tank: s.tank ?? null, engine: s.engine ?? null })),
		boosters: boosters ?? null,
		fins: fins ?? null,
		fuel: null,
		gadgets: [],
		pad: pad,
		rig: null,
	}
}
