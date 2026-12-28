// What the rocket catches from the sky as it flies: a pickup near its whole length is taken, a magnet
// draws coins in from its reach and a scoop fuel cans. It says what was taken; the run pays for coins
// and tops up the tank.
import type { Pickups } from './pickups'
import type { Effects } from './effects'
import type { Figures } from '../figures'
import type { Sight } from '../../world/play'

const REACH = 3     // m from the rocket's length a pickup is caught
const PULL = 30     // m/s a magnet draws coins in at

// where the rocket is this step: its foot, the way its nose points, its length, its middle
export type Reach = { foot: { x: number, y: number }, axis: { x: number, y: number }, tall: number, middle: { x: number, y: number } }

export function Catch(opts: { pickups: Pickups, effects: Effects, figures: Figures }) {
	const f = opts.figures
	return {
		// a step's catch: how many coins and fuel cans were taken
		step(dt: number, at: Reach, sight: Sight): { coins: number, cans: number, spanners: number } {
			let coins = 0
			let cans = 0
			let spanners = 0
			opts.pickups.around(at.middle.x, at.middle.y, sight)
			for (const p of opts.pickups.live()) {
				const along = Math.min(at.tall, Math.max(0, (p.x - at.foot.x) * at.axis.x + (p.y - at.foot.y) * at.axis.y))
				const px = at.foot.x + at.axis.x * along
				const py = at.foot.y + at.axis.y * along
				const d = Math.hypot(p.x - px, p.y - py)
				if (d < REACH) {
					opts.pickups.take(p)
					opts.effects.sparkle(p.x, p.y)
					if (p.kind === 'coin') coins++
					else if (p.kind === 'fuel') cans++
					else spanners++
				}
				else if (d < REACH + (p.kind === 'coin' ? f.magnet : f.scoop)) {
					const k = Math.min(1, PULL * dt / d)
					p.x += (px - p.x) * k
					p.y += (py - p.y) * k
				}
			}
			return { coins: coins, cans: cans, spanners: spanners }
		},
	}
}

export type Catch = ReturnType<typeof Catch>
