// A rocket in flight, in two dimensions. Lit, it flies where its nose points, working up to its pace:
// how fast the sky comes at it on screen, which is the rocket's own (figures.ts) and rises with height,
// whatever it weighs. Dry, it glides: its speed carries it up, gravity brings it back, and it can still
// steer for a fuel can. The laws are all in the drawn sky (world/squeeze), where it's dodged; the body
// is kept in real metres, so the heights and speeds shown are real ones. A step is a value function: a
// body and its inputs in, the next body out.
import { noise } from '../../world/random'
import { squeeze } from '../../world/squeeze'
import type { Figures } from '../figures'
import type { Laws } from '../tune'
import { burn, current, full, spent, type Tanks } from './stack'
import { LANDING, lie, type Ground } from './landing'

// The nose is arcade, not aerodynamics: A/D set the turn rate the nose works up to. Off the rail a
// rocket topples: it leans one way and keeps falling that way, harder the further over it is, so left
// alone it arcs to the side, and flying it is holding it up. Caught early, steering beats it (the laws
// and each rocket's feel set how hard: tune.ts). How quickly the nose answers grows with the turn rate.
const TIP = 0.2                     // of its full topple a rocket has standing straight up
const OVER = 45 * Math.PI / 180     // rad over it has the whole of it
const VANE = 2.5                    // how hard fins turn a gliding rocket's nose into its fall
// steering swings the nozzle a few degrees off the axis, as it's drawn
const GIMBAL = 6 * Math.PI / 180

export type Body = {
	x: number         // m from the pad, right positive: the rocket's middle
	y: number         // m above the deck: its middle
	vx: number
	vy: number
	angle: number     // rad from straight up, clockwise positive
	spin: number      // rad/s
	gimbal: number    // rad: the nozzle off the axis, while steering
	tanks: Tanks      // what's left, and which stage is burning
	throttle: number  // 0–1
	surge: number     // the share more pace a trick has just given it, dying away
	dry: number       // s since the last tank ran dry
	left: boolean     // it has left the pad
	apogee: number    // m: the highest its foot has been
	t: number
}

// what's flying: its figures, its length with each stage still on (the middle is half of it up),
// the seed of its drift, and the laws it flies under
export type Craft = { figures: Figures, lengths: number[], seed: number, laws: Laws }

// turn: how hard it's steered, from -1 (left) to 1 (right): a key is all of it, a thumb or a tilt any of it
export type Input = { up: boolean, down: boolean, turn: number }

// how a flight ends, when it does; one broken up in the air says what by. One down with its tanks dry
// is spent, not crashed (index.ts). A ship with flaps falls back, and touching down gently is landed,
// where it came down saying how well. One that gets to the Moon has arrived
export type End = { kind: 'crashed' | 'landed' | 'moon', speed: number, by?: string, on?: Ground }

// what happened to the stack in a step
export type Events = { staged: boolean, dropped: boolean }

export function launch(c: Craft): Body {
	return { x: 0, y: c.lengths[0] / 2, vx: 0, vy: 0, angle: 0, spin: 0, gimbal: 0, tanks: full(c.figures), throttle: 1, surge: 0, dry: 0, left: false, apogee: 0, t: 0 }
}

// the length of what's still flying
export const length = (b: Body, c: Craft) => c.lengths[b.tanks.stage]
// how high the rocket's foot is: what's reported and paid for, as the prediction counts it
export const altitude = (b: Body, c: Craft) => b.y - length(b, c) / 2

// the pace a rocket works towards where it is, drawn m/s: its burning stage's own, its boosters' shove
// while they burn, more the higher it gets, and what a trick has just thrown in
export function pace(b: Body, c: Craft): number {
	const f = c.figures
	const stage = current(f, b.tanks)
	const shove = f.boosters && b.tanks.strapped && b.tanks.boost > 0 ? f.boosters.pace : 1
	const up = 1 + c.laws.climb.more * (1 - Math.exp(-squeeze.view(Math.max(0, b.y)) / c.laws.climb.over))
	return (stage?.pace ?? 0) * shove * up * (1 + b.surge)
}

// drop: the word to drop a stage now, before it's dry
export function step(b: Body, c: Craft, input: Input, dt: number, drop: boolean): { body: Body, end: End | null, events: Events } {
	const f = c.figures
	const laws = c.laws
	const alt = altitude(b, c)
	const rate = squeeze.rate(Math.max(0, b.y))
	// solids burn flat out until they're spent; liquids follow the throttle. A ship that comes back
	// shuts down going up once it's down to the fuel it lands on, and stays shut until it's lit again
	const stage = current(f, b.tanks)
	const falling = f.flap > 0 && b.left && b.vy < 0
	const keeping = f.flap > 0 && !falling && b.tanks.fuel <= LANDING.reserve * (stage?.fuel ?? 0)
	const throttle = keeping ? 0 : stage?.throttle ? clamp(b.throttle + ((input.up ? 1 : 0) - (input.down ? 1 : 0)) * 1.5 * dt, falling ? 0 : laws.idle, 1) : 1
	const burned = burn(f, b.tanks, throttle, dt, drop ? 'now' : 'dry')
	const burning = burned.lit
	// its velocity as drawn
	let ux = b.vx * rate
	let uy = b.vy * rate
	const speed = Math.hypot(ux, uy)

	// the nose: the rate it works towards, and how quickly it gets there
	// engines that swing turn it harder, but only while they're burning
	const turn = (f.turn + (burning ? f.vector : 0)) * Math.PI / 180
	const hand = turn > 0 ? clamp(input.turn, -1, 1) : 0
	const steer = hand * turn
	let target = steer
	if (f.stable && !burning && speed > 2 && steer === 0) target = wrap(Math.atan2(ux, uy) - b.angle) * VANE * Math.min(1, speed / 20)
	// falling back on flaps it lies flat, or swings upright lit, and A/D steer the glide, not the nose
	if (falling) target = wrap(lie(b.angle, burning) - b.angle) * LANDING.flip + (burning ? steer : 0)
	else if (f.lean > 0 && b.left) {
		// which way it falls: the way it's tipped, or straight up, the way its seed leans
		const way = Math.abs(b.angle) > 0.002 ? Math.sign(b.angle) : (noise(0, c.seed) < 0.5 ? -1 : 1)
		const over = Math.min(1, TIP + (1 - TIP) * Math.abs(b.angle) / OVER)
		const gust = 1 + (noise(b.t * laws.gusts, c.seed + 7) - 0.5) * 0.6
		target += way * f.lean * over * gust
	}
	const grip = (1.5 + (f.turn + f.vector) / 15) * f.response
	// on the pad's rail it can't turn: it leaves pointing straight up
	const railed = !b.left || alt < f.rail
	const spin = railed ? 0 : b.spin + (target - b.spin) * Math.min(1, grip * dt)
	const angle = railed ? 0 : wrap(b.angle + spin * dt)
	const gimbal = b.gimbal + (-hand * GIMBAL - b.gimbal) * Math.min(1, 12 * dt)

	if (falling) {
		// coming back: gravity, the air under its flaps, A/D sliding it sideways; or lit, pushing along
		// its nose, to slow and set down
		const G = LANDING.gravity
		const k = G / (LANDING.fall * LANDING.fall) * (burning ? 0.2 : f.flap / FLAPS)
		ux += ((burning ? Math.sin(angle) * LANDING.push * throttle : hand * LANDING.glide * G) - k * speed * ux) * dt
		uy += ((burning ? Math.cos(angle) * LANDING.push * throttle : 0) - G - k * speed * uy) * dt
	}
	else {
		// lit it works up to its pace; dry, its speed carries it and gravity takes it back
		const want = pace(b, c) * (stage?.throttle ? HALF + (1 - HALF) * throttle : 1)
		const now = burning ? speed + (want - speed) * Math.min(1, laws.lift * dt) : speed
		// and either way its path comes round to its nose, keeping its speed: quickly lit, slowly gliding
		const heading = speed > 0.5 ? Math.atan2(ux, uy) : angle
		const off = wrap(angle - heading)
		const follow = burning ? (f.stable ? laws.follow : laws.slide) + (f.vector > 0 ? 2 : 0) : Math.abs(off) < Math.PI / 2 ? laws.glide : 0
		const turned = heading + off * Math.min(1, follow * dt)
		ux = Math.sin(turned) * now
		uy = Math.cos(turned) * now
		if (!burning && b.left) {
			ux -= ux * laws.fade * dt
			uy -= (laws.gravity + uy * laws.fade) * dt
		}
	}
	const vx = ux / rate
	const vy = uy / rate

	let x = b.x + vx * dt
	let y = b.y + vy * dt
	const tanks = burned.tanks
	const was = c.lengths[b.tanks.stage]
	const long = c.lengths[tanks.stage]
	// a stage dropped from the bottom: the middle of what's left is further up its axis
	if (tanks.stage !== b.tanks.stage) {
		x += Math.sin(angle) * (was - long) / 2
		y += Math.cos(angle) * (was - long) / 2
	}
	// the lowest end of it, turned as it is
	const low = y - Math.abs(Math.cos(angle)) * long / 2
	const left = b.left || low > 0.05
	const foot = y - long / 2
	const body: Body = { x: x, y: y, vx: vx, vy: vy, angle: angle, spin: spin, gimbal: gimbal, tanks: tanks, throttle: throttle, surge: b.surge * Math.exp(-SURGE * dt), dry: spent(f, tanks) ? b.dry + dt : 0, left: left, apogee: Math.max(b.apogee, foot), t: b.t + dt }
	const events = { staged: burned.staged, dropped: burned.dropped }

	if (left && low <= 0) {
		const hit = Math.hypot(vx, vy)
		const gentle = f.flap > 0 && hit <= LANDING.soft * f.soft && Math.abs(angle) <= LANDING.upright
		return { body: { ...body, y: y - low, vx: 0, vy: 0 }, end: { kind: gentle ? 'landed' : 'crashed', speed: hit }, events: events }
	}
	return { body: body, end: null, events: events }
}

const SURGE = 0.55   // 1/s a trick's surge dies away
const HALF = 0.55  // of its pace a liquid engine has left, throttled right down
const FLAPS = 8      // what the first flaps give: better ones than these fall slower

function clamp(v: number, lo: number, hi: number) {
	return Math.min(hi, Math.max(lo, v))
}

// an angle into (-π, π]
function wrap(a: number) {
	return Math.atan2(Math.sin(a), Math.cos(a))
}
