// The turret aiming itself, for a phone, where both thumbs are busy: at the nearest thing the rocket is
// about to fly into, led by how fast it's closing. Its shots are few, so it lets go by what would miss,
// and gives a shot time to land before it tries the same thing again.
import type { Aim } from './guard'
import { SHOT } from './guard'
import type { Flier } from './sky'

const REACH = 95     // drawn m off it starts firing at
const BESIDE = 20    // m off the rocket's line a thing would miss by, near enough
const AGAIN = 0.7    // s before it fires at the same thing again

type From = { x: number, y: number, vx: number, vy: number }

export function Gunner() {
	let t = 0
	const tried = new WeakMap<Flier, number>()
	return {
		aim(dt: number, from: From, fliers: readonly Flier[]): Aim {
			t += dt
			let best: { f: Flier, d: number } | null = null
			for (const f of fliers) {
				if (f.struck || t - (tried.get(f) ?? -AGAIN) < AGAIN) continue
				const x = f.x - from.x
				const y = f.y - from.y
				const d = Math.hypot(x, y)
				if (d > REACH || (best && d >= best.d)) continue
				// how fast it's closing, and how wide it would pass
				const vx = f.vx - from.vx
				const vy = f.vy - from.vy
				const v = Math.hypot(vx, vy)
				if (v < 1 || x * vx + y * vy >= 0) continue
				if (Math.abs(x * vy - y * vx) / v > BESIDE) continue
				best = { f: f, d: d }
			}
			if (!best) return { at: null, firing: false }
			const { f, d } = best
			tried.set(f, t)
			// where it'll be, as the rocket sees it, when the shot's had time to get there
			const s = d / SHOT
			return { at: { x: f.x + (f.vx - from.vx) * s, y: f.y + (f.vy - from.vy) * s }, firing: true }
		},
	}
}
