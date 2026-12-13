// How a rocket flies straight up and back down: thrust while there's propellant, drag in thinning
// air, gravity. What the pad shows before launch (apogee, how long a flight lasts) and, next sprint,
// the flight's own physics along its nose.
import type { Figures } from './rocket'

const G = 9.81
const SEA = 1.225  // kg/m³
const SCALE = 8500 // m: the air thins by e every scale height
const DT = 0.01
// a rocket with no fins wobbles: some of its thrust goes sideways, and it meets the air askew
const WOBBLE = { thrust: 0.7, drag: 1.6 }

export type Prediction = {
	apogee: number  // m
	rise: number    // s to apogee
	flight: number  // s from launch to the ground
	burn: number    // s of thrust
	top: number     // m/s, the fastest it goes
}

export function predict(f: Figures): Prediction {
	let h = 0
	let v = 0
	let t = 0
	let fuel = f.fuel
	let apogee = 0
	let rise = 0
	let top = 0
	const flow = f.isp > 0 ? f.thrust / (f.isp * G) : 0
	const thrust = f.thrust * (f.stable ? 1 : WOBBLE.thrust)
	const cd = f.cd * (f.stable ? 1 : WOBBLE.drag)
	const burn = flow > 0 ? f.fuel / flow : 0
	// a rocket too weak to lift itself sits there
	if (thrust <= (f.dry + f.fuel) * G) return { apogee: 0, rise: 0, flight: 0, burn: burn, top: 0 }
	while (t < 3600) {
		const burning = fuel > 0
		const m = f.dry + fuel
		const drag = 0.5 * SEA * Math.exp(-h / SCALE) * v * Math.abs(v) * cd * f.area
		const a = ((burning ? thrust : 0) - drag) / m - G
		v += a * DT
		h += v * DT
		if (burning) fuel = Math.max(0, fuel - flow * DT)
		t += DT
		top = Math.max(top, Math.abs(v))
		if (h > apogee) {
			apogee = h
			rise = t
		}
		if (h <= 0 && t > 0.1) break
	}
	return { apogee: apogee, rise: rise, flight: t, burn: burn, top: top }
}
