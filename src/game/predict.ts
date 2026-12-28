// How a rocket flies straight up, untouched, with no fuel caught: the flight itself (physics.ts), its
// nose held up for it, until it stops climbing. What the pad shows before launch.
import { launch, step, type Craft } from './flight/physics'
import type { Figures } from './figures'
import type { Laws } from './tune'

const DT = 1 / 40
const LONG = 900  // s: a flight this long has shown what it can do
const STILL = { up: false, down: false, left: false, right: false }

export type Prediction = {
	apogee: number  // m: the highest its foot gets
	flight: number  // s from launch to there
}

// lengths: of what's flying with each stage still on, so the foot rises as stages drop
export function predict(f: Figures, lengths: number[], laws: Laws): Prediction {
	const craft: Craft = { figures: { ...f, lean: 0 }, lengths: lengths, seed: 0, laws: laws }
	let body = launch(craft)
	while (body.t < LONG) {
		// one staged by hand is staged the moment it's dry
		body = step(body, craft, STILL, DT, body.tanks.fuel <= 0).body
		if (body.left && body.vy <= 0) break
	}
	return { apogee: body.apogee, flight: body.t }
}
