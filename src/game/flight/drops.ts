// What a flight sheds: each spent stage, and each booster, tumbling down from where it let go, under
// gravity and a little drag, until it meets the ground or the lake; and the pieces of one that blew up,
// flung out and trailing smoke as they fall. Spectacle only: nothing is paid for it, and it never
// touches the rocket.
import { Random } from '../../world/random'
import { SPIT } from '../../world/scene/lake'
import type { Drop } from '../../world/play'
import type { Build } from '../../world/art'

const G = 9.81
const DRAG = 0.08   // 1/s: a tumbling tube slows a little
const PUFFS = 14    // smoke puffs a second off a burning piece

// burning: s it still trails smoke for
type Falling = Drop & { vx: number, vy: number, spin: number, burning: number, owed: number }

export function Drops(opts: { seed: number, landed: (x: number, water: boolean) => void }) {
	const random = Random(opts.seed + 31)
	const list: Falling[] = []
	return {
		// a piece letting go at (x, y), its middle, moving as the rocket was; it's pushed off a little
		add(build: Build, x: number, y: number, angle: number, vx: number, vy: number, side: number) {
			list.push({
				build: build, x: x, y: y, angle: angle,
				vx: vx + side * random.range(1.5, 4), vy: vy - random.range(0.5, 2), spin: side * random.range(0.3, 1.2), burning: 0, owed: 0,
			})
		},
		// a piece of a rocket blown apart: flung from (x, y) at (vx, vy), tumbling, burning a while
		fling(build: Build, at: { x: number, y: number, angle: number }, v: { x: number, y: number }) {
			list.push({
				build: build, x: at.x, y: at.y, angle: at.angle,
				vx: v.x, vy: v.y, spin: random.range(-4, 4), burning: random.range(1.5, 3.5), owed: 0,
			})
		},
		// a step of their fall; what it gives back is where each burning piece puffed smoke
		step(dt: number): { x: number, y: number }[] {
			const smoke: { x: number, y: number }[] = []
			for (const d of list) {
				d.vx -= d.vx * DRAG * dt
				d.vy -= (G + d.vy * DRAG) * dt
				d.x += d.vx * dt
				d.y += d.vy * dt
				d.angle += d.spin * dt
				if (d.burning <= 0) continue
				d.burning -= dt
				d.owed += PUFFS * dt
				for (; d.owed >= 1; d.owed--) smoke.push({ x: d.x, y: d.y })
			}
			for (let i = list.length - 1; i >= 0; i--) {
				if (list[i].y > 0) continue
				opts.landed(list[i].x, Math.abs(list[i].x) > SPIT.end)
				list.splice(i, 1)
			}
			return smoke
		},
		view: (): Drop[] => list.map(d => ({ build: d.build, x: d.x, y: d.y, angle: d.angle })),
	}
}
