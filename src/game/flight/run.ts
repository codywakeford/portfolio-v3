// One flight, from ignition until it ends: the rocket's body stepped at a fixed rate, the pickups in
// the sky and what it catches, what flies in the way and what hitting it costs (less what its defence
// spares it, guard.ts), the flames and what they throw up, the wreck (blast.ts), what it sheds falling
// away, and the camera's shake. Once the last tank's dry and the
// second's up it ends, but the rocket coasts on under the result. The body flies in real metres; what
// it meets, and where it's drawn, is the squeezed sky (world/squeeze): the run keeps where the rocket
// is in it, moving as the body does, squeezed by the height it's at.
import type { Tuning } from '../tune'
import { altitude, launch, length, step, type Body, type Craft, type End, type Input } from './physics'
import { Effects } from './effects'
import { Plume, type Nozzle } from './plume'
import { Blast } from './blast'
import type { Rgb } from '../../world/picture'
import { Pickups } from './pickups'
import { Billows } from './billows'
import { Drops } from './drops'
import { Sky } from './sky'
import { Guard, type Aim } from './guard'
import { Dash, type Side } from './dash'
import { FLIERS } from '../../world/levels/fliers'
import type { Level } from '../../world/levels'
import { squeeze } from '../../world/squeeze'
import { current } from './stack'
import { height, layout, remaining, type Build } from '../../world/art'
import type { Figures } from '../figures'
import type { FlightView, Focus, Sight } from '../../world/play'

const DT = 1 / 120
const REACH = 3     // m from the rocket's length a pickup is caught
const PULL = 30     // m/s a magnet draws coins in at
const CAN = 0.3     // the share of the burning stage's tank a fuel can holds
const GRACE = 2.5   // s after a hit when nothing else can hit it
const SPIN = 1.2    // rad/s a hit sets it turning, at the hardest knock
const SPARED = 0.5  // s after a knock its defence took when nothing else can hit it
const GLANCE = 0.4  // the share of a knock's shove a glance still gives
export const SKY_COIN = 2

const STILL: Input = { up: false, down: false, left: false, right: false }

// deck: m the pad stands the rocket up; thrown: what a launch throws up off it, dust or steam
// tune: the laws it flies under and how busy the sky is, read live so a dev change is felt mid-flight
export function Run(opts: { figures: Figures, build: Build, deck: number, thrown: Rgb, seed: number, level: Level, tune: Tuning }) {
	const f = opts.figures
	const lengths = opts.build.stages.map((_, i) => height(remaining(opts.build, i, false)))
	// where the boosters sit: either side of the axis, their feet level with the rocket's
	const booster = layout(opts.build).find(p => p.slot === 'booster') ?? null
	const effects = Effects({ seed: opts.seed })
	const billows = Billows({ seed: opts.seed, deck: opts.deck, thrown: opts.thrown })
	const blast = Blast({ seed: opts.seed })
	const drops = Drops({ seed: opts.seed, landed: (x, water) => effects.splash(x, water) })
	const pickups = Pickups({ seed: opts.seed, deck: opts.deck, busy: opts.tune.sky })
	const sky = Sky({ level: opts.level, seed: opts.seed, busy: opts.tune.sky })
	const guard = Guard({ figures: f, sky: sky, effects: effects })
	const dash = Dash({ figures: f, laws: opts.tune.laws })
	// the widest stage, for what touches it
	const girth = Math.max(...opts.build.stages.map(s => s.d)) / 2
	const craft: Craft = { figures: f, lengths: lengths, seed: opts.seed, laws: opts.tune.laws }
	// how far the screen reaches round the rocket, as the last step was told
	let sight: Sight = { up: 0, down: 0, side: 0 }
	let body: Body = launch(craft)
	let end: End | null = null
	let taken = 0
	let carry = 0
	let hull = f.health
	let grace = 0
	// the rocket's middle in the squeezed sky; and how far staging has moved it, which isn't squeezed:
	// the art isn't
	let seen = { x: 0, y: body.y + opts.deck }
	let shift = { x: 0, y: 0 }
	// how far dashing has moved it, in the drawn sky: the body never moves for it
	let dashed = { x: 0, y: 0 }
	let along = 0
	// what was burning at the last step
	let burning: Nozzle[] = []
	effects.ignite()
	const first = lit()[0]
	if (first) billows.ignite(Plume.source(first))

	return {
		body: () => body,
		figures: () => f,
		altitude: () => altitude(body, craft),
		end: () => end,
		taken: () => taken,
		hull: () => hull,
		settled: () => end !== null && effects.calm() && blast.calm(),
		guard: () => guard.state(),
		jets: () => dash.state(),
		// Q or E: a dash to that side, if the jets have one and it's still flying
		dash: (side: Side) => !end && body.left && dash.go(side),
		// aim: where the turret's pointed, if it's fitted, and whether it's firing
		step(dt: number, input: Input, seeing: Sight, aim: Aim) {
			sight = seeing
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
					const across = end ? 0 : dash.step(DT)
					const { rx, ry } = axes(body)
					dashed = { x: dashed.x + rx * across, y: dashed.y + ry * across }
					follow(was)
					if (!end && next.end) {
						end = next.end
						if (end.kind === 'crashed') {
							effects.burst(foot().x, foot().y, length(body, craft))
							blast.flash(foot().x, foot().y, length(body, craft))
						}
					}
					if (!end) collect(DT)
				}
				const v = speed()
				const nozzles = end ? [] : lit()
				burning = nozzles
				sky.step(DT, { x: seen.x, y: seen.y, vx: v.x, vy: v.y, alt: foot().y, burning: nozzles.length > 0 }, sight)
				guard.step(DT, { x: seen.x, y: seen.y, vx: v.x, vy: v.y }, aim, !end)
				grace = Math.max(0, grace - DT)
				if (!end && body.left && grace === 0 && !dash.safe()) dodge()
				billows.step(DT, nozzles.length ? Plume.source(nozzles[0]) : null)
				effects.step(DT, nozzles)
				blast.step(DT)
				for (const p of drops.step(DT)) blast.trail(p.x, p.y + opts.deck)
			}
		},
		view(): FlightView {
			return {
				build: remaining(opts.build, body.tanks.stage, body.tanks.strapped),
				x: seen.x,
				y: seen.y,
				angle: body.angle,
				roll: dash.roll(),
				gimbal: body.gimbal,
				gone: end?.kind === 'crashed',
				blink: grace > 0 && Math.floor(grace * 8) % 2 === 0,
				radar: f.radar,
				fliers: sky.list().map(s => ({ id: s.id, x: s.x, y: s.y, dir: s.dir, frame: Math.floor((s.t + s.phase) * FLIERS[s.id].fps) % FLIERS[s.id].frames, struck: s.struck })),
				pickups: pickups.live(),
				dots: [...effects.dots(), ...blast.dots(), ...(end?.kind === 'crashed' ? [] : guard.dots(seen, length(body, craft) / 2 + 1.5, { x: axes(body).ax, y: axes(body).ay }))],
				puffs: [...billows.puffs(), ...blast.puffs()],
				flames: Plume.flames(burning),
				flashes: [...Plume.flashes(burning, opts.deck), ...blast.flashes()],
				drops: drops.view().map(d => ({ ...d, y: d.y + opts.deck })),
			}
		},
		focus(): Focus {
			return { x: seen.x, y: seen.y, shake: Math.max(effects.shake(), blast.shake()) }
		},
	}

	// where the rocket is in the squeezed sky after a step: moved as the body moved, squeezed by its
	// height, but a stage dropping moves it by what it moves it, so the drawn rocket stays whole
	function follow(was: Body) {
		const rate = squeeze.rate(body.y + opts.deck)
		if (body.tanks.stage !== was.tanks.stage) {
			const drop = (lengths[was.tanks.stage] - lengths[body.tanks.stage]) / 2
			shift = { x: shift.x + Math.sin(body.angle) * drop, y: shift.y + Math.cos(body.angle) * drop }
		}
		along += body.vx * rate * DT
		seen = { x: along + shift.x + dashed.x, y: squeeze.view(body.y + opts.deck - shift.y) + shift.y + dashed.y }
	}

	// the rocket's velocity as it's drawn
	function speed() {
		const rate = squeeze.rate(body.y + opts.deck)
		return { x: body.vx * rate, y: body.vy * rate }
	}

	// along the rocket's axis, and across it to the right
	function axes(b: Body) {
		return { ax: Math.sin(b.angle), ay: Math.cos(b.angle), rx: Math.cos(b.angle), ry: -Math.sin(b.angle) }
	}

	// the rocket's foot, where the nozzle is: half its length back from the middle along its axis, as
	// drawn. Before follow(), seen is still where the body was a step ago
	function foot(b = body) {
		const { ax, ay } = axes(b)
		const half = length(b, craft) / 2
		return { x: seen.x - ax * half, y: seen.y - ay * half }
	}

	// what's burning: the stage's engine, and the boosters' while they're on and have fuel
	function lit(): Nozzle[] {
		const out: Nozzle[] = []
		const at = foot()
		const v = speed()
		const base = { angle: body.angle + body.gimbal, vx: v.x, vy: v.y }
		const stage = current(f, body.tanks)
		const d = opts.build.stages[body.tanks.stage]?.d ?? 0
		if (stage && body.tanks.fuel > 0) out.push({ ...at, ...base, d: d, engines: stage.engines, thrust: stage.thrust, power: stage.throttle ? body.throttle : 1, exhaust: stage.exhaust })
		// a dash puffs gas from the side it pushes away from
		const puff = dash.puffing()
		if (puff) {
			const { rx, ry } = axes(body)
			out.push({ x: seen.x - rx * puff * girth, y: seen.y - ry * puff * girth, vx: v.x, vy: v.y, angle: body.angle + puff * Math.PI / 2, d: 1, engines: 1, thrust: 0, power: 1, exhaust: 'gas' })
		}
		if (booster && f.boosters && body.tanks.strapped && body.tanks.boost > 0) {
			const { rx, ry } = axes(body)
			for (const side of [-1, 1]) out.push({ x: at.x + rx * side * Math.abs(booster.x), y: at.y + ry * side * Math.abs(booster.x), ...base, angle: body.angle, d: booster.w, engines: 1, thrust: f.boosters.thrust / 2, power: 1, exhaust: f.boosters.exhaust })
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
			const v = speed()
			drops.add(piece, at.x + ax * half, at.y + ay * half - opts.deck, b.angle, v.x, v.y, 0)
			return
		}
		if (!booster || !opts.build.boosters) return
		const one: Build = { stages: [{ tank: opts.build.boosters, engine: null, d: booster.w }], boosters: null, nose: null, fins: null }
		const half = height(one) / 2
		for (const side of [-1, 1]) {
			const off = side * Math.abs(booster.x)
			const v = speed()
			drops.add(one, at.x + rx * off + ax * half, at.y + ry * off + ay * half - opts.deck, b.angle, v.x, v.y, side)
		}
	}

	// a pickup is caught near the rocket's whole length; a magnet draws coins in from its reach, and a
	// scoop fuel cans
	function collect(dt: number) {
		const a = foot()
		const { ax, ay } = axes(body)
		const tall = length(body, craft)
		pickups.around(seen.x, seen.y, sight)
		for (const p of pickups.live()) {
			const along = Math.min(tall, Math.max(0, (p.x - a.x) * ax + (p.y - a.y) * ay))
			const px = a.x + ax * along
			const py = a.y + ay * along
			const d = Math.hypot(p.x - px, p.y - py)
			if (d < REACH) {
				pickups.take(p)
				effects.sparkle(p.x, p.y)
				if (p.kind === 'coin') taken += Math.round(SKY_COIN * f.coins)
				else refuel()
			}
			else if (d < REACH + (p.kind === 'coin' ? f.magnet : f.scoop)) {
				const k = Math.min(1, PULL * dt / d)
				p.x += (px - p.x) * k
				p.y += (py - p.y) * k
			}
		}
	}

	// whatever the rocket's length touches costs a hull point and shoves it off its line; then grace,
	// while it blinks and nothing can hit it. With no hull left it breaks up and falls. Its defence may
	// spare it: a bubble takes the knock whole, a deflector turns one met head-on into a glancing shove
	function dodge() {
		const a = foot()
		const { ax, ay } = axes(body)
		const tall = length(body, craft)
		const points = Array.from({ length: Math.ceil(tall) + 1 }, (_, i) => ({ x: a.x + ax * Math.min(i, tall), y: a.y + ay * Math.min(i, tall) }))
		const hit = sky.touching(points, girth)
		if (!hit) return
		const k = { ...FLIERS[hit.id], knock: FLIERS[hit.id].knock * opts.tune.sky.knock }
		const middle = seen
		// a knock is felt as the drawn rocket's: up high a metre drawn is many real ones
		const rate = squeeze.rate(body.y + opts.deck)
		const d = Math.hypot(middle.x - hit.x, middle.y - hit.y) || 1
		const away = { x: (middle.x - hit.x) / d, y: (middle.y - hit.y) / d }
		effects.struck((middle.x + hit.x) / 2, (middle.y + hit.y) / 2, k.bits)
		sky.strike(hit, { x: -away.x * k.knock * 0.5, y: -away.y * k.knock * 0.5 })
		const cost = guard.knock({ x: ax, y: ay }, { x: -away.x, y: -away.y })
		if (cost === 'bubble') {
			grace = SPARED
			return
		}
		if (cost === 'glance') {
			body = { ...body, vx: body.vx + away.x * k.knock * GLANCE / rate, vy: body.vy + away.y * k.knock * GLANCE / rate }
			grace = SPARED
			return
		}
		// shoved away from it, and set turning: which way depends on which side it came from
		const side = Math.sign(away.x * ay - away.y * ax) || 1
		body = { ...body, vx: body.vx + away.x * k.knock / rate, vy: body.vy + away.y * k.knock / rate, spin: body.spin + side * SPIN * Math.min(1, k.knock / 15) }
		hull -= 1
		grace = GRACE
		if (hull > 0) return
		end = { kind: 'crashed', speed: Math.hypot(body.vx, body.vy), by: k.name }
		const flung = blast.go({ x: seen.x, y: seen.y, angle: body.angle }, speed(), length(body, craft), remaining(opts.build, body.tanks.stage, body.tanks.strapped))
		for (const f of flung) drops.fling(f.build, { ...f.at, y: f.at.y - opts.deck }, f.v)
	}

	// a fuel can tops up the stage that's burning, or the last one if it's dry
	function refuel() {
		const stage = current(f, body.tanks)
		if (!stage) return
		body = { ...body, tanks: { ...body.tanks, fuel: Math.min(stage.fuel, body.tanks.fuel + stage.fuel * CAN * f.can) }, dry: 0 }
	}
}

export type Run = ReturnType<typeof Run>
