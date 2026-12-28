// What flies in the sky round a flight: patterns (patterns.ts) laid just out of sight ahead of the rocket,
// whichever way it's heading, turned to face it, and more off to either side, so there's sky worth
// flying through wherever it turns. Each is from what lives in the band it's in, with a breather between
// it and the last; each thing moves as its kind does, and is gone once it's far behind. Higher up they're
// harder and closer together. Which ones touch the rocket's length is asked here, and which it only just
// missed; what either does is the run's. All of it is in the squeezed sky (world/squeeze).
import type { Busy } from '../tune'
import type { Sight } from '../../world/play'
import { Random, noise } from '../../world/random'
import { FLIERS, LARGER, type FlierId, type Motion } from '../../world/levels/fliers'
import { zone, type Level } from '../../world/levels'
import { squeeze } from '../../world/squeeze'
import { PATTERNS, next as choose, type PatternId, type Setting } from './patterns'

const START = { least: 190, after: 3.6 }  // m up where the sky begins, or s at the rocket's pace if that's further: a launch is under way, and steering, before it meets anything
const AWAY = 120        // m up a launch is over, and the sky fills down to LOW
const LOW = 90          // m: clear of the trees and the tower
const MARGIN = 12       // m past the screen's edges things are placed, so they come into view, never appear in it
const FAR = 300         // m past the screen's edges a thing is forgotten
const SWING = 0.5       // s the way it's heading is smoothed over: a dodge isn't a turn
const DOWN = -0.35      // falling more steeply than this, nothing new is laid
const LINE = 65         // m either side of its line that's its own: only what's laid for the line goes there
const BESIDE = 28       // m between a pattern on the line and one that isn't
const SIDES = [0.7, -0.7, 1.25, -1.25, 1.9, -1.9]  // rad off its heading the rest of the sky is filled at
const TRIES = { line: 3, side: 6 }        // steps out a pattern is tried at, for room
const STRIDE = 30       // m a step
const HARDEST = 5000    // m up, as drawn, where the sky is as hard as it gets
const REST = { easy: 1.9, hard: 0.6 }     // s at its pace between patterns
const CANS = { easy: 6.5, hard: 11 }      // s of flight between fuel cans
const OFF = { least: 16, most: 44 }       // m off the line a can sits
const PAIRED = { from: 0.55, chance: 0.4 } // how hard it is before something may cross a pattern, and how often
const FAIR = 0.7        // of its drawn size a thing's hit box is: a near miss looks like a miss
const CLOSE = 5         // m past its hit box that's a near miss

export type Flier = {
	id: FlierId
	x: number
	y: number          // m above the ground, as the camera sees it: its middle
	vx: number
	vy: number
	dir: 1 | -1        // which way it faces
	t: number          // s it's been flying
	phase: number      // s its animation runs behind its flock's
	home: { x: number, y: number }   // what a kite hangs round, a drone hovers at
	struck: boolean    // it's been hit, and flies on clear
	close: 'no' | 'near' | 'paid'    // whether the rocket's beside it, and whether that miss has counted
}

// how each motion sets off, by which way it faces and its speed; the rest stay put and move round home
const STILL = () => ({ x: 0, y: 0 })
const ACROSS = (dir: 1 | -1, speed: number) => ({ x: dir * speed, y: 0 })
const VELOCITY: Record<Motion, (dir: 1 | -1, speed: number) => { x: number, y: number }> = {
	glide: ACROSS,
	flit: ACROSS,
	cross: ACROSS,
	rise: (_, speed) => ({ x: 0, y: speed }),
	fall: (dir, speed) => ({ x: dir * speed * 0.35, y: -speed * 0.8 }),
	hang: STILL,
	hover: STILL,
}

// pace: drawn m/s it's working up to; lift: 1/s how quickly
type Rocket = { x: number, y: number, vx: number, vy: number, pace: number, lift: number }
// what a pattern leaves for the pickups: its trail of coins, and a can in the breather after it
export type Laid = { coins: { x: number, y: number }[], cans: { x: number, y: number }[] }

type Point = { x: number, y: number }
// a way, turned by an angle, clockwise
const turned = (w: Point, a: number): Point => ({ x: w.x * Math.cos(a) + w.y * Math.sin(a), y: w.y * Math.cos(a) - w.x * Math.sin(a) })
const mix = (a: number, b: number, k: number) => a + (b - a) * k

// busy: how hard it is, how long between things, how fast they go; girth: half the rocket's width
export function Sky(opts: { level: Level, seed: number, busy: Busy, girth: number, lay: (l: Laid) => void }) {
	const random = Random(opts.seed * 13 + 5)
	const list: Flier[] = []
	const busy = opts.busy
	// where something's been laid, a thing or a coin, so the next keeps its distance
	let taken: Point[] = []
	let last: PatternId | null = null
	let heading: Point = { x: 0, y: 1 }
	let floor: number | null = null
	let since = 0  // s since the last can
	let turn = 0   // whose go it is of SIDES

	return {
		list: () => list as readonly Flier[],
		// rocket: its middle, velocity and pace, from the ground, as drawn; sight: how far the screen
		// reaches round it
		step(dt: number, rocket: Rocket, sight: Sight) {
			steer(dt, rocket)
			if (rocket.y > AWAY) floor = LOW
			else floor ??= Math.max(START.least, rocket.pace * START.after)
			since += dt
			if (rocket.pace > 0 && heading.y > DOWN) {
				lay(heading, rocket, sight, floor, true)
				// one side a step: they've all been round before any's missed
				turn = (turn + 1) % SIDES.length
				lay(turned(heading, SIDES[turn]), rocket, sight, floor, false)
			}
			taken = taken.filter(p => Math.hypot(p.x - rocket.x, p.y - rocket.y) < Math.max(sight.side, sight.up) + FAR)
			for (const f of list) move(f, dt)
			for (let i = list.length - 1; i >= 0; i--) {
				const f = list[i]
				if (Math.abs(f.x - rocket.x) > sight.side + FAR || f.y - rocket.y > sight.up + FAR || rocket.y - f.y > sight.down + FAR) list.splice(i, 1)
			}
		},
		// the first thing, not already hit, that touches the rocket: points along its axis, each with
		// the rocket's half-width round it
		touching(points: { x: number, y: number }[], r: number): Flier | null {
			for (const f of list) {
				if (!f.struck && within(f, points, r)) return f
			}
			return null
		},
		// the things it has just got past with nothing to spare, each once
		missed(points: { x: number, y: number }[], r: number): Flier[] {
			return list.filter(f => {
				if (f.struck || f.close === 'paid') return false
				if (within(f, points, r + CLOSE)) {
					f.close = 'near'
					return false
				}
				if (f.close !== 'near') return false
				f.close = 'paid'
				return true
			})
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

	// the way it's heading, smoothed; off the pad, up
	function steer(dt: number, rocket: Rocket) {
		const v = Math.hypot(rocket.vx, rocket.vy)
		if (v < 5) return
		const k = Math.min(1, dt / SWING)
		const x = heading.x + (rocket.vx / v - heading.x) * k
		const y = heading.y + (rocket.vy / v - heading.y) * k
		const d = Math.hypot(x, y)
		if (d > 0.01) heading = { x: x / d, y: y / d }
	}

	// a pattern laid along a way out from the rocket, just past the edge of the screen, if there's room
	// for it there. line: along the way it's going; else it's sky to turn into, kept off its line
	function lay(way: Point, rocket: Rocket, sight: Sight, floor: number, line: boolean) {
		const edge = Math.min(
			way.x === 0 ? Infinity : sight.side / Math.abs(way.x),
			way.y === 0 ? Infinity : (way.y > 0 ? sight.up : sight.down) / Math.abs(way.y),
		) + MARGIN
		const at = (far: number): Point => ({ x: rocket.x + way.x * far, y: rocket.y + way.y * far })
		const first = at(edge)
		if (first.y < floor) return
		const hard = Math.min(1, (Math.max(0, first.y - START.least) / HARDEST) ** 0.8 * busy.hard)
		const here = zone(opts.level, squeeze.real(first.y))
		const rest = Math.max(30, mix(REST.easy, REST.hard, hard) * busy.rest * (here.calm ?? 1) * rocket.pace)
		// how close it may come to what's already there: a breather along the line, less beside it
		const room = (p: Point) => taken.every(t => Math.hypot(t.x - p.x, t.y - p.y) >= (line && Math.abs(aside(t, rocket)) > LINE ? BESIDE : rest))
		if (!room(first)) return

		const s: Setting = { random: random, cast: here.cast, hard: hard, pace: rocket.pace, girth: opts.girth, room: busy.gap }
		const id = choose(s, last)
		const p = PATTERNS[id](s)
		const things = [...p.things]
		if (hard > PAIRED.from && id !== 'crossing' && s.cast.mover.length && random.next() < PAIRED.chance) {
			things.push(...PATTERNS.crossing({ ...s, hard: 0 }).things.map(t => ({ ...t, y: p.tall * 0.5 })))
		}
		// what of it hangs back towards the rocket goes further out
		const back = Math.min(0, ...things.map(t => t.y), ...p.coins.map(c => c.y))
		for (let i = 0; i < (line ? TRIES.line : TRIES.side); i++) {
			const foot = at(edge - back + i * STRIDE)
			// a pattern's own place, turned to the way it's laid along
			const place = (q: Point): Point => ({ x: foot.x + way.x * q.y + way.y * q.x, y: foot.y + way.y * q.y - way.x * q.x })
			const fliers = things.flatMap(t => set(t.id, place(t), way, rocket))
			const coins = p.coins.map(place)
			const cans = line && since * busy.cans >= mix(CANS.easy, CANS.hard, hard)
				? [place({ x: (random.next() < 0.5 ? -1 : 1) * random.range(OFF.least, OFF.most), y: p.tall + rest * 0.5 })]
				: []
			const spots = [...fliers.map(f => f.home), ...coins]
			const hidden = (q: Point, w: number, h: number) => Math.abs(q.x - rocket.x) > sight.side + w || q.y - rocket.y > sight.up + h || rocket.y - q.y > sight.down + h
			const clear = [...spots, ...cans].every(q => q.y > floor && hidden(q, 3, 3) && room(q) && (line || Math.abs(aside(q, rocket)) > LINE))
				&& fliers.every(f => f.y > floor && hidden(f, FLIERS[f.id].size.w * LARGER / 2, FLIERS[f.id].size.h * LARGER / 2))
			if (!clear) continue
			last = id
			if (cans.length) since = 0
			list.push(...fliers)
			taken.push(...spots)
			opts.lay({ coins: coins, cans: cans })
			return
		}
	}

	// how far off the rocket's line a place is, to either side
	function aside(p: Point, rocket: Rocket) {
		return (p.x - rocket.x) * heading.y - (p.y - rocket.y) * heading.x
	}

	// a thing of a pattern, and its flock, set off so it's where it should be when the rocket gets there:
	// what crosses starts to one side, what rises lower, what falls higher. Met flying sideways, what
	// crosses comes the other way
	function set(id: FlierId, at: Point, way: Point, rocket: Rocket): Flier[] {
		const k = FLIERS[id]
		const dir: 1 | -1 = Math.abs(way.x) > 0.7 ? (way.x > 0 ? -1 : 1) : random.next() < 0.5 ? 1 : -1
		const v = VELOCITY[k.motion](dir, random.range(k.speed[0], k.speed[1]) * busy.speed)
		// off the pad it's slow now but won't be: the time it's still to lose working up to its pace
		const late = Math.max(0, 1 - Math.hypot(rocket.vx, rocket.vy) / rocket.pace) / rocket.lift
		const meet = Math.hypot(at.x - rocket.x, at.y - rocket.y) / rocket.pace + late
		return Array.from({ length: k.flock }, (_, i): Flier => {
			// a flock flies in a V behind its leader
			const back = Math.ceil(i / 2) * (i % 2 ? 1 : -1)
			const fx = at.x - dir * Math.abs(back) * k.size.w * LARGER * 1.3
			const fy = at.y + back * k.size.h * LARGER * 1.6
			return {
				id: id, x: fx - v.x * meet, y: fy - v.y * meet, vx: v.x, vy: v.y,
				dir: dir, t: 0, phase: i * 0.13, home: { x: fx, y: fy }, struck: false, close: 'no',
			}
		})
	}

	// one step of a thing's motion, as its kind moves; once hit it just coasts off
	function move(f: Flier, dt: number) {
		f.t += dt
		if (f.struck) {
			f.x += f.vx * dt
			f.y += f.vy * dt
			return
		}
		switch (FLIERS[f.id].motion) {
			case 'glide':
				f.x += f.vx * dt
				f.y = f.home.y + Math.sin(f.t * 0.9 + f.phase) * 1.2
				break
			case 'flit':
				f.x += f.vx * dt
				f.y = f.home.y + (noise(f.t * 1.5, f.home.x * 7 + f.home.y) - 0.5) * 8
				break
			case 'hang':
				f.x = f.home.x + Math.sin(f.t * 0.7) * 1.5
				f.y = f.home.y + Math.sin(f.t * 1.1) * 0.8
				break
			case 'hover':
				// swinging about where it's meant to be
				f.x = f.home.x + Math.sin(f.t * 1.4 + f.home.x) * 4
				f.y = f.home.y + Math.sin(f.t * 2) * 0.5
				break
			case 'rise':
			case 'cross':
			case 'fall':
				f.x += f.vx * dt
				f.y += f.vy * dt
				break
		}
	}
}

// whether any of some points is inside a thing's hit box, r out from it
function within(f: Flier, points: { x: number, y: number }[], r: number) {
	const k = FLIERS[f.id]
	const hw = k.size.w / 2 * LARGER * FAIR + r
	const hh = k.size.h / 2 * LARGER * FAIR + r
	return points.some(p => Math.abs(p.x - f.x) < hw && Math.abs(p.y - f.y) < hh)
}

export type Sky = ReturnType<typeof Sky>
