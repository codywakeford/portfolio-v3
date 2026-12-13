// A rocket in flight, in two dimensions: thrust along its nose, drag against its motion in air that
// thins with height, gravity, propellant burning off, until a second after the tank runs dry. It
// turns about its middle. The air pulls its
// path round to follow the nose, hard with fins and weakly without, so a turn under power is a
// curve, not a slide. A step is a value function: a body and its inputs in, the next body out.
import { noise } from '../../world/random'
import type { Figures } from '../rocket'
import { GRACE, UNSTABLE } from '../predict'

const G = 9.81
const SEA = 1.225
const SCALE = 8500
// The nose is arcade, not aerodynamics: A/D set the turn rate the nose works up to, and beat the
// drift. A finless rocket drifts off its heading, a little slower than it can be turned back; a
// finned one holds it. How quickly the nose answers grows with the turn rate: junk is sluggish.
const WOBBLE = 12 * Math.PI / 180   // rad/s: the finless drift at its strongest
const DRIFT = 0.5                   // how fast the drift changes its mind
const VANE = 2.5                    // how hard fins turn a coasting rocket's nose into its fall
// how hard the air turns the path towards the nose, at sea level: 1/s
const FOLLOW = { finned: 2.5, bare: 0.8 }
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
	fuel: number      // kg left
	throttle: number  // 0–1
	dry: number       // s since the tank ran dry
	left: boolean     // it has left the pad
	apogee: number    // m: the highest its foot has been
	t: number
}

// what's flying: its figures, its length (the middle is half of it up), and the seed of its drift
export type Craft = { figures: Figures, length: number, seed: number }

export type Input = { up: boolean, down: boolean, left: boolean, right: boolean }

// how a flight ends, when it does
export type End = { kind: 'spent' | 'crashed' | 'stuck', speed: number }

export function launch(c: Craft): Body {
	return { x: 0, y: c.length / 2, vx: 0, vy: 0, angle: 0, spin: 0, gimbal: 0, fuel: c.figures.fuel, throttle: 1, dry: 0, left: false, apogee: 0, t: 0 }
}

// how high the rocket's foot is: what's reported and paid for, as the prediction counts it
export const altitude = (b: Body, c: Craft) => b.y - c.length / 2

export function step(b: Body, c: Craft, input: Input, dt: number): { body: Body, end: End | null } {
	const f = c.figures
	const m = f.dry + b.fuel
	const alt = altitude(b, c)
	// solids burn flat out until they're spent; liquids follow the throttle
	const throttle = f.throttle ? clamp(b.throttle + ((input.up ? 1 : 0) - (input.down ? 1 : 0)) * 1.5 * dt, 0, 1) : 1
	const burning = b.fuel > 0
	const flow = burning && f.isp > 0 ? f.thrust * throttle / (f.isp * G) : 0
	const thrust = burning ? f.thrust * throttle * (f.stable ? 1 : UNSTABLE.thrust) : 0
	const fuel = Math.max(0, b.fuel - flow * dt)
	const speed = Math.hypot(b.vx, b.vy)
	const rho = SEA * Math.exp(-Math.max(0, alt) / SCALE)

	// the nose: the rate it works towards, and how quickly it gets there
	const turn = f.turn * Math.PI / 180
	const steer = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * turn
	let target = steer
	if (!f.stable && b.left) target += (noise(b.t * DRIFT, c.seed) - 0.5) * 2 * WOBBLE
	else if (f.stable && !burning && speed > 2 && steer === 0) target = wrap(Math.atan2(b.vx, b.vy) - b.angle) * VANE * Math.min(1, speed / 20)
	const grip = 1.5 + f.turn / 15
	// on the pad's rail it can't turn: it leaves pointing straight up
	const railed = !b.left || alt < f.rail
	const spin = railed ? 0 : b.spin + (target - b.spin) * grip * dt
	const angle = railed ? 0 : wrap(b.angle + spin * dt)
	// the nozzle swings against the turn, so the thrust pushes the tail round
	const gimbal = b.gimbal + (-Math.sign(steer) * GIMBAL - b.gimbal) * Math.min(1, 12 * dt)
	const push = railed ? 0 : angle + gimbal

	// forces
	const drag = 0.5 * rho * speed * speed * f.cd * (f.stable ? 1 : UNSTABLE.drag) * f.area
	let ax = (thrust * Math.sin(push) - (speed > 0 ? drag * b.vx / speed : 0)) / m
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
		const k = (f.stable ? FOLLOW.finned : FOLLOW.bare) * (rho / SEA) * Math.min(1, v / 15)
		const turned = heading + toward * Math.min(1, k * dt)
		vx = Math.sin(turned) * v
		vy = Math.cos(turned) * v
	}

	const x = b.x + vx * dt
	const y = b.y + vy * dt
	// the lowest end of it, turned as it is
	const low = y - Math.abs(Math.cos(angle)) * c.length / 2
	const left = b.left || low > 0.05
	const foot = y - c.length / 2
	const body: Body = { x: x, y: y, vx: vx, vy: vy, angle: angle, spin: spin, gimbal: gimbal, fuel: fuel, throttle: throttle, dry: fuel > 0 ? 0 : b.dry + dt, left: left, apogee: Math.max(b.apogee, foot), t: b.t + dt }

	if (!b.left && !left) body.y = c.length / 2
	if (left && low <= 0) {
		const hit = Math.hypot(vx, vy)
		return { body: { ...body, y: y - low, vx: 0, vy: 0 }, end: { kind: 'crashed', speed: hit } }
	}
	if (left && body.dry >= GRACE) return { body: body, end: { kind: 'spent', speed: Math.hypot(vx, vy) } }
	if (!left && fuel <= 0 && body.t > 0.5) return { body: body, end: { kind: 'stuck', speed: 0 } }
	return { body: body, end: null }
}

function clamp(v: number, lo: number, hi: number) {
	return Math.min(hi, Math.max(lo, v))
}

// an angle into (-π, π]
function wrap(a: number) {
	return Math.atan2(Math.sin(a), Math.cos(a))
}
