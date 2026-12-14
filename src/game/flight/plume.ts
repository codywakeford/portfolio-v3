// The flame out of each lit nozzle, and the light it throws: shaped by what it burns (exhaust.ts),
// one flame for each engine in a cluster, longer the harder each engine pushes. Near the ground its
// light falls on the deck and the smoke too.
import { EXHAUST, type Exhaust } from '../exhaust'
import type { Flame, Flash } from '../../world/play'
import type { Source } from './billows'

// a lit nozzle, as drawn: where its exhaust leaves and which way it points, how wide it is and how
// many engines it is, how hard they push all together, and how hard it's burning, 0 to 1
export type Nozzle = { x: number, y: number, angle: number, vx: number, vy: number, d: number, engines: number, thrust: number, power: number, exhaust: Exhaust }

const HEFT = 6000    // N: an engine this strong has a flame of its exhaust's length, as drawn
const LOW = 45       // m over the deck its light still reaches the ground

export const Plume = {
	// what a nozzle throws up off the deck while it's low: its push and colours. The smoke's lit from
	// under by the flame and the hot deck, warmer than a clean flame's own colour
	source: (n: Nozzle): Source => ({ x: n.x, y: n.y, thrust: n.thrust, smoke: EXHAUST[n.exhaust].smoke, fire: warmed(EXHAUST[n.exhaust].flame.color) }),
	flames(nozzles: Nozzle[]): Flame[] {
		return nozzles.flatMap(n => {
			const look = EXHAUST[n.exhaust].flame
			if (look.long === 0 || n.power <= 0) return []
			const w = Math.min(n.d * 0.6, n.d * 0.9 / n.engines)
			const long = look.long * w * reach(n) * (0.55 + 0.45 * n.power)
			const rx = Math.cos(n.angle)
			const ry = -Math.sin(n.angle)
			return Array.from({ length: n.engines }, (_, i) => {
				const off = (i - (n.engines - 1) / 2) * n.d * 0.85 / n.engines
				return { x: n.x + rx * off, y: n.y + ry * off, angle: n.angle, d: w, long: long, wide: look.wide, core: look.core, color: look.color, diamonds: look.diamonds, power: n.power }
			})
		})
	},
	// each flame's light round it, and while it's low, on the deck under it
	flashes(nozzles: Nozzle[], deck: number): Flash[] {
		return nozzles.flatMap(n => {
			const look = EXHAUST[n.exhaust].flame
			if (look.light === 0 || n.power <= 0) return []
			const long = look.long * n.d * 0.5 * reach(n)
			const glow: Flash = { x: n.x - Math.sin(n.angle) * long * 0.3, y: n.y - Math.cos(n.angle) * long * 0.3, r: long * 0.9 + n.d * 1.5, color: look.color, alpha: Math.min(0.5, look.light * 0.5) * n.power }
			const high = (n.y - deck) / LOW
			if (high >= 1) return [glow]
			return [glow, { x: n.x, y: deck, r: long * 3 + 20, color: look.color, alpha: look.light * 0.5 * n.power * (1 - high) }]
		})
	},
}

// how much longer than its exhaust's own a flame is, by how hard each engine pushes
const reach = (n: Nozzle) => Math.min(2, Math.max(0.6, Math.sqrt(n.thrust / n.engines / HEFT)))

const WARM = [1, 0.58, 0.26]
const warmed = (c: [number, number, number]): [number, number, number] => [c[0] + (WARM[0] - c[0]) * 0.6, c[1] + (WARM[1] - c[1]) * 0.6, c[2] + (WARM[2] - c[2]) * 0.6]
