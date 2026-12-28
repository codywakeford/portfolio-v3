// The rule every rocket keeps, so buying one is always a step up: flown the day it's bought, with every
// part its player could have by then, it's at least as fast as the rocket that found it, and burns at
// least as long. Checked when the game loads, which the site's build does, so a change to a part that
// breaks it can't ship.
import { fit, brought } from './fit'
import { figures } from './figures'
import { LEVELS, PARTS } from './parts'
import { ROCKETS } from './rockets'
import { TREE, home } from './tree'
import { defaults, type Tuning } from './tune'

export type Margin = { pace: number, burn: number }

// every part a player can own with the rockets found on the way to one, itself included, at the top of
// its levels, and every pad
function known(id: string): Record<string, number> {
	const rockets = new Set<string>()
	for (let r: string | null = id; r; r = home(r)?.id ?? null) rockets.add(r)
	const mine = (p: string) => TREE.some(n => n.id === p) && rockets.has(home(p)?.id ?? '')
	return Object.fromEntries(PARTS.filter(p => !p.planned && (p.slot === 'pad' || p.slot === 'site' || mine(p.id))).map(p => [p.id, LEVELS]))
}

// a rocket's pace and burn the day it's bought, and with all of its own research, under some tuning (the
// defaults, or the dev panel's live ones)
export function margins(tuning: Tuning, id: string): { bought: Margin, best: Margin } {
	const feel = tuning.rockets[id]
	if (!feel) throw new Error(`balance: no feel for "${id}"`)
	const of = (owned: Record<string, number>): Margin => {
		const f = figures(fit(id, owned), owned, { rocket: id, laws: tuning.laws, feel: feel })
		return { pace: f.pace, burn: f.burn }
	}
	const from = home(id)
	return { bought: of({ ...Object.fromEntries(brought(id).map(p => [p, 0])), ...(from ? known(from.id) : {}) }), best: of(known(id)) }
}

// throws, naming every rocket that breaks a rule and how far
export function balance() {
	const tuning = defaults()
	const broken: string[] = []
	for (const r of ROCKETS.filter(r => r.ship)) {
		const from = home(r.id)
		if (!from) continue
		const now = margins(tuning, r.id).bought
		const was = margins(tuning, from.id).best
		if (now.pace < was.pace) broken.push(`${r.id} flies at ${now.pace.toFixed(1)}, slower than the ${from.id} at its best (${was.pace.toFixed(1)})`)
		if (now.burn < was.burn) broken.push(`${r.id} burns ${now.burn.toFixed(1)} s, less than the ${from.id} at its best (${was.burn.toFixed(1)})`)
	}
	if (broken.length) throw new Error(`balance: ${broken.join('; ')}`)
}
