// What flies in the sky round a flight: things placed ahead of the rocket as it climbs, by the band
// they're in (the level's zones), aimed so some cross its path and most don't, each moving as its
// kind does, and gone once they're far behind. Which ones touch the rocket's length is asked here;
// what a hit does is the run's.
import { Random, noise } from '../../world/random'
import { FLIERS, LARGER, type FlierId } from '../../world/levels/fliers'
import { zone, type Level } from '../../world/levels'

const START = 110       // m up where the sky begins: the tower stands clear
const AHEAD = 3         // s of climb ahead things are placed, so they're there before they're seen
const SEEN = 160        // m ahead, at least: the screen above the rocket
const FAR = 700         // m away a thing is forgotten
const KITE = 24         // m of line under a kite as drawn (before LARGER), which hits too
const FAIR = 0.7        // of its drawn size a thing's hit box is: a near miss looks like a miss

export type Flier = {
	id: FlierId
	x: number
	y: number          // m above the ground, as the camera sees it: its middle
	vx: number
	vy: number
	dir: 1 | -1        // which way it faces
	t: number          // s it's been flying
	phase: number      // s its animation runs behind its flock's
	home: { x: number, y: number }   // what a kite hangs round, a glider circles, a drone darts about
	struck: boolean    // it's been hit, and flies on clear
}

export function Sky(opts: { level: Level, seed: number }) {
	const random = Random(opts.seed * 13 + 5)
	const list: Flier[] = []
	let next = START

	return {
		list: () => list as readonly Flier[],
		// rocket: its middle, velocity and its foot's height, all from the ground
		step(dt: number, rocket: { x: number, y: number, vx: number, vy: number, alt: number }) {
			const reach = rocket.alt + Math.max(SEEN, rocket.vy * AHEAD)
			while (rocket.vy > 0 && next < reach) next += place(next, rocket)
			for (const f of list) move(f, dt)
			for (let i = list.length - 1; i >= 0; i--) {
				const f = list[i]
				if (Math.abs(f.x - rocket.x) > FAR || Math.abs(f.y - rocket.y) > FAR) list.splice(i, 1)
			}
		},
		// the first thing, not already hit, that touches the rocket: points along its axis, each with
		// the rocket's half-width round it
		touching(points: { x: number, y: number }[], r: number): Flier | null {
			for (const f of list) {
				if (f.struck) continue
				const k = FLIERS[f.id]
				const hw = k.size.w / 2 * LARGER * FAIR + r
				const hh = k.size.h / 2 * LARGER * FAIR + r
				if (points.some(p => Math.abs(p.x - f.x) < hw && Math.abs(p.y - f.y) < hh)) return f
				if (f.id === 'kite' && points.some(p => line(f, p) < r + 0.3)) return f
			}
			return null
		},
		// a thing hit: it bursts and is gone, or flies on, shoved, never hit again
		strike(f: Flier, push: { x: number, y: number }) {
			if (FLIERS[f.id].bursts) list.splice(list.indexOf(f), 1)
			else {
				f.struck = true
				f.vx += push.x
				f.vy += push.y
			}
		},
	}

	// things at height y, of a kind the band there holds; how far up the next goes
	function place(y: number, rocket: { x: number, y: number, vx: number, vy: number, alt: number }): number {
		const band = zone(opts.level, y)
		const upper = opts.level.zones[opts.level.zones.indexOf(band) + 1]?.from ?? Infinity
		if (!band.density) return Math.max(100, upper - y)
		const id = pick(band.fliers)
		const k = FLIERS[id]
		// when the rocket would get there, and where it would be
		const meet = Math.min(8, (y - rocket.alt) / Math.max(rocket.vy, 15))
		const path = rocket.x + rocket.vx * meet
		const at = path + (random.next() < band.aimed ? random.range(-10, 10) : random.range(-110, 110))
		const dir: 1 | -1 = random.next() < 0.5 ? 1 : -1
		const speed = random.range(k.speed[0], k.speed[1])
		for (let i = 0; i < k.flock; i++) {
			// a flock flies in a V behind its leader
			const back = Math.ceil(i / 2) * (i % 2 ? 1 : -1)
			const fx = at - dir * Math.abs(back) * k.size.w * LARGER * 1.3
			const fy = y + back * k.size.h * LARGER * 1.6 + (k.motion === 'glide' ? random.range(-2, 2) : 0)
			const crossing = k.motion === 'cross' || k.motion === 'glide' || k.motion === 'flit'
			const x = crossing ? fx - dir * speed * meet : fx
			// things that rise start lower, to be at y when the rocket is
			const start = k.motion === 'rise' ? fy - speed * meet : fy
			list.push({
				id: id, x: x, y: start, vx: crossing ? dir * speed : 0, vy: k.motion === 'rise' ? speed : 0,
				dir: dir, t: 0, phase: i * 0.13, home: { x: fx, y: fy }, struck: false,
			})
		}
		const through = (y - band.from) / Math.max(1, Math.min(upper, 12_000) - band.from)
		return 100 / (band.density * (1 + 0.6 * through)) * random.range(0.6, 1.4)
	}

	function pick(fliers: { id: FlierId, weight: number }[]): FlierId {
		let r = random.next() * fliers.reduce((s, f) => s + f.weight, 0)
		for (const f of fliers) if ((r -= f.weight) < 0) return f.id
		return fliers[fliers.length - 1].id
	}

	// one step of a thing's motion, as its kind moves; once hit it just coasts off
	function move(f: Flier, dt: number) {
		f.t += dt
		const k = FLIERS[f.id]
		if (f.struck) {
			f.x += f.vx * dt
			f.y += f.vy * dt
			return
		}
		const seed = f.home.x * 7 + f.home.y
		switch (k.motion) {
			case 'glide':
				f.x += f.vx * dt
				f.y = f.home.y + Math.sin(f.t * 0.9 + f.phase) * 1.2
				break
			case 'flit':
				f.x += f.vx * dt
				f.y = f.home.y + (noise(f.t * 1.5, seed) - 0.5) * 8
				break
			case 'rise':
				f.y += f.vy * dt
				f.x += (noise(f.t * 0.3, seed) - 0.5) * 2 * dt
				break
			case 'hang':
				f.x = f.home.x + Math.sin(f.t * 0.7) * 1.5
				f.y = f.home.y + Math.sin(f.t * 1.1) * 0.8
				break
			case 'hover': {
				// waits, then darts somewhere else nearby
				const goal = f.home.x + (noise(Math.floor(f.t / 2.5), seed) - 0.5) * 30
				const step = Math.sign(goal - f.x) * Math.min(Math.abs(goal - f.x), k.speed[1] * dt)
				f.x += step
				if (Math.abs(step) > 0.01) f.dir = step > 0 ? 1 : -1
				f.y = f.home.y + Math.sin(f.t * 2) * 0.3
				break
			}
			case 'circle': {
				const a = f.t * (k.speed[0] / 30) * f.dir
				f.x = f.home.x + Math.sin(a) * 30
				f.y = f.home.y - f.t * 0.6
				f.dir = Math.cos(a) * f.dir > 0 ? 1 : -1
				break
			}
			case 'cross':
				f.x += f.vx * dt
				break
		}
	}
}

// how far a point is from a kite's line, which runs down and behind it as the art draws it
function line(f: Flier, p: { x: number, y: number }) {
	const ax = f.x
	const ay = f.y - 1.6 * LARGER
	const bx = f.x - 8 * LARGER * f.dir
	const by = f.y - KITE * LARGER
	const dx = bx - ax
	const dy = by - ay
	const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.y - ay) * dy) / (dx * dx + dy * dy)))
	return Math.hypot(p.x - (ax + dx * t), p.y - (ay + dy * t))
}

export type Sky = ReturnType<typeof Sky>
