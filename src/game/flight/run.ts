// One flight, from ignition until it ends: the rocket's body stepped at a fixed rate, the pickups in
// the sky and what it catches, the exhaust and the wreck as dots, what it sheds falling away, and the
// camera's shake. Once the last tank's dry and the second's up it ends, but the rocket coasts on
// under the result.
import { altitude, launch, length, step, type Body, type Craft, type End, type Input } from './physics'
import { Effects, type Nozzle } from './effects'
import { scatter } from './pickups'
import { Billows } from './billows'
import { Drops } from './drops'
import { current } from './stack'
import { height, layout, remaining, type Build } from '../../world/art'
import type { Figures } from '../figures'
import type { FlightView, Focus } from '../../world/play'

const DT = 1 / 120
const REACH = 3     // m from the rocket's length a pickup is caught
const PULL = 30     // m/s a magnet draws coins in at
const CAN = 0.3     // the share of the burning stage's tank a fuel can holds
export const SKY_COIN = 2

const STILL: Input = { up: false, down: false, left: false, right: false }

// deck: m the pad stands the rocket up
export function Run(opts: { figures: Figures, build: Build, deck: number, seed: number, reach: number }) {
	const f = opts.figures
	const lengths = opts.build.stages.map((_, i) => height(remaining(opts.build, i, false)))
	// where the boosters sit: either side of the axis, their feet level with the rocket's
	const booster = layout(opts.build).find(p => p.slot === 'booster') ?? null
	const effects = Effects({ seed: opts.seed })
	const billows = Billows({ seed: opts.seed, deck: opts.deck })
	const drops = Drops({ seed: opts.seed, landed: (x, water) => effects.splash(x, water) })
	const pickups = scatter(opts.seed, opts.reach, opts.deck)
	const craft: Craft = { figures: f, lengths: lengths, seed: opts.seed }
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
					const was = body
					const next = step(body, craft, end ? STILL : input, DT)
					if (!(end && next.end?.kind === 'crashed')) body = next.body
					if (next.events.staged) shed(was, true)
					else if (next.events.dropped) shed(was, false)
					if (!end && next.end) {
						end = next.end
						if (end.kind === 'crashed') effects.burst(foot().x, foot().y, length(body, craft))
					}
					if (!end) collect(DT)
				}
				const nozzles = end ? [] : lit()
				billows.step(DT, nozzles.length ? foot() : null)
				effects.step(DT, nozzles)
				drops.step(DT)
			}
		},
		view(): FlightView {
			return {
				build: remaining(opts.build, body.tanks.stage, body.tanks.strapped),
				x: body.x,
				y: body.y + opts.deck,
				angle: body.angle,
				gimbal: body.gimbal,
				gone: end?.kind === 'crashed',
				pickups: pickups.filter(p => !p.taken),
				dots: effects.dots(),
				puffs: billows.puffs(),
				drops: drops.view().map(d => ({ ...d, y: d.y + opts.deck })),
			}
		},
		focus(): Focus {
			return { x: body.x, y: body.y + opts.deck, shake: effects.shake() }
		},
	}

	// along the rocket's axis, and across it to the right
	function axes(b: Body) {
		return { ax: Math.sin(b.angle), ay: Math.cos(b.angle), rx: Math.cos(b.angle), ry: -Math.sin(b.angle) }
	}

	// the rocket's foot, where the nozzle is: half its length back from the middle along its axis
	function foot(b = body) {
		const { ax, ay } = axes(b)
		const half = length(b, craft) / 2
		return { x: b.x - ax * half, y: b.y + opts.deck - ay * half }
	}

	// what's burning: the stage's engine, and the boosters' while they're on and have fuel
	function lit(): Nozzle[] {
		const out: Nozzle[] = []
		const at = foot()
		const base = { angle: body.angle + body.gimbal, vx: body.vx, vy: body.vy }
		const stage = current(f, body.tanks)
		if (stage && body.tanks.fuel > 0) out.push({ ...at, ...base, power: stage.throttle ? body.throttle : 1, exhaust: stage.exhaust })
		if (booster && f.boosters && body.tanks.strapped && body.tanks.boost > 0) {
			const { rx, ry } = axes(body)
			for (const side of [-1, 1]) out.push({ x: at.x + rx * side * Math.abs(booster.x), y: at.y + ry * side * Math.abs(booster.x), ...base, angle: body.angle, power: 1, exhaust: f.boosters.exhaust })
		}
		return out
	}

	// what let go in a step, as it was the step before: the bottom stage (boosters and fins with it),
	// or the boosters alone
	function shed(b: Body, stage: boolean) {
		const { ax, ay, rx, ry } = axes(b)
		const at = foot(b)
		if (stage) {
			const i = b.tanks.stage
			const piece: Build = { stages: [opts.build.stages[i]], boosters: b.tanks.strapped ? opts.build.boosters : null, nose: null, fins: i === 0 ? opts.build.fins : null }
			const half = (lengths[i] - (lengths[i + 1] ?? 0)) / 2
			drops.add(piece, at.x + ax * half, at.y + ay * half - opts.deck, b.angle, b.vx, b.vy, 0)
			return
		}
		if (!booster || !opts.build.boosters) return
		const one: Build = { stages: [{ tank: opts.build.boosters, engine: null, d: booster.w }], boosters: null, nose: null, fins: null }
		const half = height(one) / 2
		for (const side of [-1, 1]) {
			const off = side * Math.abs(booster.x)
			drops.add(one, at.x + rx * off + ax * half, at.y + ry * off + ay * half - opts.deck, b.angle, b.vx, b.vy, side)
		}
	}

	// a pickup is caught near the rocket's whole length; a magnet draws coins in from its reach
	function collect(dt: number) {
		const a = foot()
		const { ax, ay } = axes(body)
		const tall = length(body, craft)
		for (const p of pickups) {
			if (p.taken) continue
			const along = Math.min(tall, Math.max(0, (p.x - a.x) * ax + (p.y - a.y) * ay))
			const px = a.x + ax * along
			const py = a.y + ay * along
			const d = Math.hypot(p.x - px, p.y - py)
			if (d < REACH) {
				p.taken = true
				effects.sparkle(p.x, p.y)
				if (p.kind === 'coin') taken += SKY_COIN
				else refuel()
			}
			else if (p.kind === 'coin' && d < REACH + f.magnet) {
				const k = Math.min(1, PULL * dt / d)
				p.x += (px - p.x) * k
				p.y += (py - p.y) * k
			}
		}
	}

	// a fuel can tops up the stage that's burning, or the last one if it's dry
	function refuel() {
		const stage = current(f, body.tanks)
		if (!stage) return
		body = { ...body, tanks: { ...body.tanks, fuel: Math.min(stage.fuel, body.tanks.fuel + stage.fuel * CAN) }, dry: 0 }
	}
}

export type Run = ReturnType<typeof Run>
