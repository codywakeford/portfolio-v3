// What a flight sheds: each spent stage, and each booster, tumbling down from where it let go, under
// gravity and a little drag, until it meets the ground or the lake. Spectacle only: nothing is paid
// for it, and it never touches the rocket.
import { Random } from '../../world/random'
import type { Drop } from '../../world/play'
import type { Build } from '../../world/art'

const G = 9.81
const DRAG = 0.08   // 1/s: a tumbling tube slows a little
const SPIT = 70     // m either side of the pad there's land; beyond it, the lake

type Falling = Drop & { vx: number, vy: number, spin: number }

export function Drops(opts: { seed: number, landed: (x: number, water: boolean) => void }) {
	const random = Random(opts.seed + 31)
	const list: Falling[] = []
	return {
		// a piece letting go at (x, y), its middle, moving as the rocket was; it's pushed off a little
		add(build: Build, x: number, y: number, angle: number, vx: number, vy: number, side: number) {
			list.push({
				build: build, x: x, y: y, angle: angle,
				vx: vx + side * random.range(1.5, 4), vy: vy - random.range(0.5, 2), spin: side * random.range(0.3, 1.2),
			})
		},
		step(dt: number) {
			for (const d of list) {
				d.vx -= d.vx * DRAG * dt
				d.vy -= (G + d.vy * DRAG) * dt
				d.x += d.vx * dt
				d.y += d.vy * dt
				d.angle += d.spin * dt
			}
			for (let i = list.length - 1; i >= 0; i--) {
				if (list[i].y > 0) continue
				opts.landed(list[i].x, Math.abs(list[i].x) > SPIT)
				list.splice(i, 1)
			}
		},
		view: (): Drop[] => list.map(d => ({ build: d.build, x: d.x, y: d.y, angle: d.angle })),
	}
}
