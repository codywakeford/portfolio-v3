// One flight, from ignition until it ends: the rocket's body stepped at a fixed rate, the pickups in
// the sky and what it catches, the exhaust and the wreck as dots, and the camera's shake. Once the
// tank's dry and the second's up it ends, but the rocket coasts on under the result.
import { altitude, launch, step, type Body, type Craft, type End, type Input } from './physics'
import { Effects } from './effects'
import { scatter } from './pickups'
import { Billows } from './billows'
import { height, type Build } from '../../world/art'
import type { Figures } from '../rocket'
import type { FlightView, Focus } from '../../world/play'

const DT = 1 / 120
const REACH = 3     // m from the rocket's length a pickup is caught
const PULL = 30     // m/s a magnet draws coins in at
const CAN = 0.3     // the share of a full tank a fuel can holds
export const SKY_COIN = 2

const STILL: Input = { up: false, down: false, left: false, right: false }

// deck: m the pad stands the rocket up
export function Run(opts: { figures: Figures, build: Build, deck: number, seed: number, reach: number }) {
	const f = opts.figures
	const tall = height(opts.build)
	const effects = Effects({ seed: opts.seed, exhaust: f.exhaust })
	const billows = Billows({ seed: opts.seed, deck: opts.deck })
	const pickups = scatter(opts.seed, opts.reach, opts.deck)
	const craft: Craft = { figures: f, length: tall, seed: opts.seed }
	let body: Body = launch(craft)
	let end: End | null = null
	let taken = 0
	let carry = 0
	effects.ignite()
	billows.ignite()

	return {
		body: () => body,
		altitude: () => altitude(body, craft),
		end: () => end,
		taken: () => taken,
		settled: () => end !== null && effects.calm(),
		step(dt: number, input: Input) {
			carry += Math.min(dt, 0.1)
			while (carry >= DT) {
				carry -= DT
				// a wreck stays where it fell; a spent rocket coasts on, its flight already over
				if (end?.kind !== 'crashed') {
					const next = step(body, craft, end ? STILL : input, DT)
					if (!(end && next.end?.kind === 'crashed')) body = next.body
					if (!end && next.end) {
						end = next.end
						if (end.kind === 'crashed') effects.burst(foot().x, foot().y, tall)
					}
					if (!end) collect(DT)
				}
				const burning = !end && body.fuel > 0
				billows.step(DT, burning ? foot() : null)
				effects.step(DT, burning ? { ...foot(), angle: body.angle + body.gimbal, vx: body.vx, vy: body.vy, power: f.throttle ? body.throttle : 1 } : null)
			}
		},
		view(): FlightView {
			return {
				build: opts.build,
				x: body.x,
				y: body.y + opts.deck,
				angle: body.angle,
				gimbal: body.gimbal,
				gone: end?.kind === 'crashed',
				pickups: pickups.filter(p => !p.taken),
				dots: effects.dots(),
				puffs: billows.puffs(),
			}
		},
		focus(): Focus {
			return { x: body.x, y: body.y + opts.deck, shake: effects.shake() }
		},
	}

	// the rocket's foot, where the nozzle is: half its length back from the middle along its axis
	function foot() {
		return { x: body.x - Math.sin(body.angle) * tall / 2, y: body.y + opts.deck - Math.cos(body.angle) * tall / 2 }
	}

	// a pickup is caught near the rocket's whole length; a magnet draws coins in from its reach
	function collect(dt: number) {
		const a = foot()
		const dx = Math.sin(body.angle)
		const dy = Math.cos(body.angle)
		for (const p of pickups) {
			if (p.taken) continue
			const along = Math.min(tall, Math.max(0, (p.x - a.x) * dx + (p.y - a.y) * dy))
			const px = a.x + dx * along
			const py = a.y + dy * along
			const d = Math.hypot(p.x - px, p.y - py)
			if (d < REACH) {
				p.taken = true
				effects.sparkle(p.x, p.y)
				if (p.kind === 'coin') taken += SKY_COIN
				else body = { ...body, fuel: Math.min(f.fuel, body.fuel + f.fuel * CAN), dry: 0 }
			}
			else if (p.kind === 'coin' && d < REACH + f.magnet) {
				const k = Math.min(1, PULL * dt / d)
				p.x += (px - p.x) * k
				p.y += (py - p.y) * k
			}
		}
	}
}

export type Run = ReturnType<typeof Run>
