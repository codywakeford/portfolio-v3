// How a rocket flies straight up, flown well: thrust while there's propellant, drag in thinning air,
// gravity, until a second after the tank runs dry. What the pad shows before launch.
import type { Figures } from './rocket'

const G = 9.81
const SEA = 1.225  // kg/m³
const SCALE = 8500 // m: the air thins by e every scale height
const DT = 0.01

// The rules the prediction and the flight share:
// what flying without fins costs: thrust wasted on the wobble, and the air met askew
export const UNSTABLE = { thrust: 0.7, drag: 1.6 }
// how long a flight lasts once the tank is dry: long enough to reach a fuel can, if one's close
export const GRACE = 1

export type Prediction = {
	apogee: number  // m: the highest it gets before the flight ends
	flight: number  // s from launch to the end
	burn: number    // s of thrust
	top: number     // m/s, the fastest it goes
}

export function predict(f: Figures): Prediction {
	let h = 0
	let v = 0
	let t = 0
	let fuel = f.fuel
	let apogee = 0
	let top = 0
	const flow = f.isp > 0 ? f.thrust / (f.isp * G) : 0
	const thrust = f.thrust * (f.stable ? 1 : UNSTABLE.thrust)
	const cd = f.cd * (f.stable ? 1 : UNSTABLE.drag)
	const burn = flow > 0 ? f.fuel / flow : 0
	// a rocket too weak to lift itself sits there
	if (thrust <= (f.dry + f.fuel) * G) return { apogee: 0, flight: 0, burn: burn, top: 0 }
	while (t < burn + GRACE) {
		const burning = fuel > 0
		const m = f.dry + fuel
		const drag = 0.5 * SEA * Math.exp(-h / SCALE) * v * Math.abs(v) * cd * f.area
		const a = ((burning ? thrust : 0) - drag) / m - G
		v += a * DT
		h += v * DT
		if (burning) fuel = Math.max(0, fuel - flow * DT)
		t += DT
		top = Math.max(top, Math.abs(v))
		apogee = Math.max(apogee, h)
	}
	return { apogee: apogee, flight: t, burn: burn, top: top }
}
