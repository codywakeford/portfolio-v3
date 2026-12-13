// How a rocket flies straight up, flown well: its stack burning stage by stage (stack.ts), drag in
// thinning air, gravity, until a second after the last tank runs dry. What the pad shows before launch.
import { burn, full, mass, spent } from './flight/stack'
import type { Figures } from './figures'

const G = 9.81
const SEA = 1.225  // kg/m³
const SCALE = 8500 // m: the air thins by e every scale height
const DT = 0.01

// The rules the prediction and the flight share:
// what flying without fins costs: thrust wasted on the wobble, and the air met askew
export const UNSTABLE = { thrust: 0.7, drag: 1.6 }
// how long a flight lasts once the last tank is dry: long enough to reach a fuel can, if one's close
export const GRACE = 1

export type Prediction = {
	apogee: number  // m: the highest its foot gets before the flight ends
	flight: number  // s from launch to the end
	burn: number    // s of thrust
	top: number     // m/s, the fastest it goes
}

// lengths: of what's flying with each stage still on, so the foot rises as stages drop
export function predict(f: Figures, lengths: number[]): Prediction {
	const none = { apogee: 0, flight: 0, burn: 0, top: 0 }
	// a rocket too weak to lift itself sits there
	if (f.thrust * (f.stable ? 1 : UNSTABLE.thrust) <= f.mass * G) return none
	const cd = f.cd * (f.stable ? 1 : UNSTABLE.drag)
	let tanks = full(f)
	let h = 0
	let v = 0
	let t = 0
	let burnt = 0
	let dry = 0
	let apogee = 0
	let top = 0
	// a ship that can't empty its tanks would never end: a long flight's worth is plenty
	while (dry < GRACE && t < 3600) {
		const m = mass(f, tanks)
		const b = burn(f, tanks, 1, DT)
		const drag = 0.5 * SEA * Math.exp(-h / SCALE) * v * Math.abs(v) * cd * f.area
		const a = (b.thrust * (f.stable ? 1 : UNSTABLE.thrust) - drag) / m - G
		v += a * DT
		h += v * DT
		if (b.tanks.stage !== tanks.stage) h += lengths[tanks.stage] - lengths[b.tanks.stage]
		if (b.thrust > 0) burnt = t + DT
		tanks = b.tanks
		dry = spent(f, tanks) ? dry + DT : 0
		t += DT
		top = Math.max(top, Math.abs(v))
		apogee = Math.max(apogee, h)
	}
	return { apogee: apogee, flight: t, burn: burnt, top: top }
}
