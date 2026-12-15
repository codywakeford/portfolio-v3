// A rocket in flight, in two dimensions: thrust along its nose, drag against its motion in air that
// thins with height, gravity, its stack burning stage by stage (stack.ts), until a second after the
// last tank runs dry. It turns about its middle. The air pulls its
// path round to follow the nose, hard with fins and weakly without, so a turn under power is a
// curve, not a slide. A step is a value function: a body and its inputs in, the next body out.
import { noise } from '../../world/random'
import type { Figures } from '../figures'
import { GRACE } from '../predict'
import type { Laws } from '../tune'
import { burn, current, full, mass, spent, staging, type Tanks } from './stack'
import { LANDING, lie, type Ground } from './landing'

// The nose is arcade, not aerodynamics: A/D set the turn rate the nose works up to. Off the rail a
// rocket topples: it leans one way and keeps falling that way, harder the further over it is, so left
// alone it arcs to the side and comes down, and flying it is holding it up. Caught early, steering
// beats it; past the point its topple outruns the turn rate, it's gone (the laws and each rocket's
// feel set how hard: tune.ts). How quickly the nose answers grows with the turn rate: junk is sluggish.
const TIP = 0.2                     // of its full topple a rocket has standing straight up
const OVER = 45 * Math.PI / 180     // rad over it has the whole of it
const VANE = 2.5                    // how hard fins turn a coasting rocket's nose into its fall
// steering swings the nozzle a few degrees off the axis: that's what turns the rocket, and the thrust
// never leaves its length by more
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
	dry: number       // s since the last tank ran dry
	left: boolean     // it has left the pad
	apogee: number    // m: the highest its foot has been
	t: number
}

// what's flying: its figures, its length with each stage still on (the middle is half of it up),
// the seed of its drift, and the laws it flies under
export type Craft = { figures: Figures, lengths: number[], seed: number, laws: Laws }

export type Input = { up: boolean, down: boolean, left: boolean, right: boolean }

// how a flight ends, when it does; one broken up in the air says what by. A ship with flaps never
// ends spent: it falls back, and touching down gently is landed, where it came down saying how well
export type End = { kind: 'spent' | 'crashed' | 'stuck' | 'landed', speed: number, by?: string, on?: Ground }

// what happened to the stack in a step
export type Events = { staged: boolean, dropped: boolean }

export function launch(c: Craft): Body {
	return { x: 0, y: c.lengths[0] / 2, vx: 0, vy: 0, angle: 0, spin: 0, gimbal: 0, tanks: full(c.figures), throttle: 1, dry: 0, left: false, apogee: 0, t: 0 }
}

// the length of what's still flying
export const length = (b: Body, c: Craft) => c.lengths[b.tanks.stage]
// how high the rocket's foot is: what's reported and paid for, as the prediction counts it
export const altitude = (b: Body, c: Craft) => b.y - length(b, c) / 2

// drop: the word to drop a stage, for a ship staged by hand
export function step(b: Body, c: Craft, input: Input, dt: number, drop: boolean): { body: Body, end: End | null, events: Events } {
	const f = c.figures
	const laws = c.laws
	const G = laws.gravity
	const m = mass(f, b.tanks)
	const alt = altitude(b, c)
	// solids burn flat out until they're spent; liquids follow the throttle. A ship that comes back
	// shuts down going up once it's down to the fuel it lands on, and stays shut until it's lit again
	const stage = current(f, b.tanks)
	const falling = f.flap > 0 && b.left && b.vy < 0
	const keeping = f.flap > 0 && !falling && b.tanks.fuel <= LANDING.reserve * (stage?.fuel ?? 0)
	const throttle = keeping ? 0 : stage?.throttle ? clamp(b.throttle + ((input.up ? 1 : 0) - (input.down ? 1 : 0)) * 1.5 * dt, 0, 1) : 1
	const burned = burn(f, b.tanks, throttle, dt, staging(f, drop))
	const burning = burned.thrust > 0
	const thrust = burned.thrust * (f.stable ? 1 : laws.unstable.thrust)
	const speed = Math.hypot(b.vx, b.vy)
	const rho = laws.air * Math.exp(-Math.max(0, alt) / laws.thin)

	// the nose: the rate it works towards, and how quickly it gets there
	// engines that swing turn it harder, but only while they're burning
	const turn = (f.turn + (burning ? f.vector : 0)) * Math.PI / 180
	const steer = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * turn
	let target = steer
	if (f.stable && !burning && speed > 2 && steer === 0) target = wrap(Math.atan2(b.vx, b.vy) - b.angle) * VANE * Math.min(1, speed / 20)
	// falling back on flaps it lies flat, or swings upright lit, and A/D steer the glide, not the nose
	const flop = falling && !burning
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
	const spin = railed ? 0 : b.spin + (target - b.spin) * grip * dt
	const angle = railed ? 0 : wrap(b.angle + spin * dt)
	// the nozzle swings against the turn, so the thrust pushes the tail round
	const gimbal = b.gimbal + (-Math.sign(steer) * GIMBAL - b.gimbal) * Math.min(1, 12 * dt)
	const push = railed ? 0 : angle + gimbal

	// forces
	const drag = 0.5 * rho * speed * speed * f.cd * (f.stable ? 1 : laws.unstable.drag) * f.area * (flop ? f.flap : 1)
	const glide = flop ? Math.sign(steer) * LANDING.glide * G * Math.min(1, rho / laws.air * 4) : 0
	let ax = (thrust * Math.sin(push) - (speed > 0 ? drag * b.vx / speed : 0)) / m + glide
	let ay = (thrust * Math.cos(push) - (speed > 0 ? drag * b.vy / speed : 0)) / m - G
	// on the deck until thrust beats weight
	if (!b.left && ay <= 0) {
		ax = 0
		ay = 0
	}
	let vx = b.vx + ax * dt
	let vy = b.vy + ay * dt

	// under power the air turns the path towards where the nose points, keeping its speed: thick
	// air and fins turn it hardest. Coasting it doesn't, or a falling tube would glide like a wing
	const v = Math.hypot(vx, vy)
	const off = wrap(angle - Math.atan2(vx, vy))
	if (b.left && burning && v > 1 && Math.abs(off) < Math.PI / 2) {
		const heading = Math.atan2(vx, vy)
		const toward = off
		// swinging engines push the path round themselves, so thin air doesn't loosen it
		const air = f.vector > 0 ? 1 : rho / laws.air
		const k = (f.stable ? laws.follow : laws.slide) * air * Math.min(1, v / 15)
		const turned = heading + toward * Math.min(1, k * dt)
		vx = Math.sin(turned) * v
		vy = Math.cos(turned) * v
	}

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
	const empty = spent(f, tanks)
	const body: Body = { x: x, y: y, vx: vx, vy: vy, angle: angle, spin: spin, gimbal: gimbal, tanks: tanks, throttle: throttle, dry: empty ? b.dry + dt : 0, left: left, apogee: Math.max(b.apogee, foot), t: b.t + dt }
	const events = { staged: burned.staged, dropped: burned.dropped }

	if (!b.left && !left) body.y = long / 2
	if (left && low <= 0) {
		const hit = Math.hypot(vx, vy)
		const gentle = f.flap > 0 && hit <= LANDING.soft && Math.abs(angle) <= LANDING.upright
		return { body: { ...body, y: y - low, vx: 0, vy: 0, angle: gentle ? angle : body.angle }, end: { kind: gentle ? 'landed' : 'crashed', speed: hit }, events: events }
	}
	if (left && body.dry >= GRACE && f.flap === 0) return { body: body, end: { kind: 'spent', speed: Math.hypot(vx, vy) }, events: events }
	if (!left && empty && body.t > 0.5) return { body: body, end: { kind: 'stuck', speed: 0 }, events: events }
	return { body: body, end: null, events: events }
}

function clamp(v: number, lo: number, hi: number) {
	return Math.min(hi, Math.max(lo, v))
}

// an angle into (-π, π]
function wrap(a: number) {
	return Math.atan2(Math.sin(a), Math.cos(a))
}
