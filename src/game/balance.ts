// The rule every rocket keeps: it gets off the pad with a shove, as bought and with everything there is
// bought, each part at the top of its levels and every extra on. Thrust over weight is the game's feel
// of speed, and a rocket under the floor crawls; so the parts' numbers are held to it, checked when the
// game loads, which the site's build does, so a change to a part that breaks it can't ship.
import { fit, brought } from './fit'
import { figures } from './figures'
import { LEVELS, PARTS } from './parts'
import { ROCKETS } from './rockets'
import { defaults, type Tuning } from './tune'
import type { Level } from '../world/levels'

export const FLOOR = { bought: 2, loaded: 1.8 }  // thrust / weight, at the least: as bought, and with everything on it

const PADS = { dirt: 0, timber: 0, concrete: 0, tower: 0 }

// a rocket's thrust / weight as bought and with everything on it, under some tuning (the defaults, or
// the dev panel's live ones)
export function margins(tuning: Tuning, id: string): { bought: number, loaded: number } {
	const feel = tuning.rockets[id]
	if (!feel) throw new Error(`balance: no feel for "${id}"`)
	const everything = Object.fromEntries(PARTS.filter(p => !p.planned).map(p => [p.id, LEVELS]))
	const twr = (owned: Record<string, number>) => figures(fit(id, owned), owned, { laws: tuning.laws, feel: feel }).twr
	return { bought: twr({ ...Object.fromEntries(brought(id).map(p => [p, 0])), ...PADS }), loaded: twr(everything) }
}

// throws, naming every rocket under the floor and how far
export function balance(level: Level) {
	const tuning = defaults(level)
	const under: string[] = []
	for (const r of ROCKETS.filter(r => r.ship)) {
		const m = margins(tuning, r.id)
		if (m.bought < FLOOR.bought) under.push(`${r.id} as bought ${m.bought.toFixed(2)} (at least ${FLOOR.bought})`)
		if (m.loaded < FLOOR.loaded) under.push(`${r.id} with everything ${m.loaded.toFixed(2)} (at least ${FLOOR.loaded})`)
	}
	if (under.length) throw new Error(`balance: rockets too slow off the pad, thrust / weight: ${under.join('; ')}`)
}
