// The jets' dash (Q, E): the rocket hops sideways, across its own axis, rolling once round as it goes,
// without its nose moving off its line. It's a move of the drawn rocket by a set distance, eased in and
// out over the dash's time, not a shove the air would turn back to the nose; for the first part of it
// nothing can hit it, so a good dash goes through what's coming, not just out of its way. The jets
// hold a few dashes, each coming back after its recharge.
import type { Figures } from '../figures'
import type { Laws } from '../tune'

export type Side = -1 | 1   // left, right

export function Dash(opts: { figures: Figures, laws: Laws }) {
	const jets = opts.figures.dash
	const laws = opts.laws.dash
	let ready = jets?.dashes ?? 0
	let charging = 0
	let going: { side: Side, t: number } | null = null

	return {
		// start a dash to one side, if the jets have one ready and none's going; whether it started
		go(side: Side): boolean {
			if (!jets || ready === 0 || going) return false
			ready--
			going = { side: side, t: 0 }
			return true
		},
		// a step: the dashes recharge, one at a time, and a dash moves on. What it moved the rocket
		// across its axis this step, in drawn metres, right positive
		step(dt: number): number {
			if (jets && ready < jets.dashes) {
				charging += dt
				if (charging >= jets.recharge) {
					ready++
					charging = 0
				}
			}
			if (!going || !jets) return 0
			const was = ease(going.t / laws.time)
			going.t = Math.min(laws.time, going.t + dt)
			const moved = going.side * jets.reach * laws.reach * (ease(going.t / laws.time) - was)
			if (going.t >= laws.time) going = null
			return moved
		},
		// rad it's rolled round its axis, one whole turn over a dash, the way it's going; 0 between dashes
		roll: () => going ? going.side * Math.PI * 2 * ease(going.t / laws.time) : 0,
		// nothing can hit it: early in a dash
		safe: () => going !== null && going.t < laws.safe,
		// the side it's puffing from while a dash pushes it, or null
		puffing: (): Side | null => going && going.t < laws.time * 0.6 ? going.side : null,
		// what the HUD shows: dashes ready (null with no jets), and the next one's share charged
		state: () => ({ dashes: jets ? ready : null, charging: jets ? charging / jets.recharge : 0 }),
	}
}

export type Dash = ReturnType<typeof Dash>

// smooth in and out: 0 to 1 over 0 to 1
function ease(u: number) {
	const k = Math.min(1, Math.max(0, u))
	return k * k * (3 - 2 * k)
}
