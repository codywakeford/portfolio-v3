// One flight, from ignition until it ends: the rocket's body stepped at a fixed rate, the pickups in
// the sky and what it catches, what flies in the way and what hitting it costs (less what its defence
// spares it, guard.ts), the flames and what they throw up, the wreck (blast.ts), what it sheds falling
// away, and the camera's shake. The body flies in real metres; what
// it meets, and where it's drawn, is the squeezed sky (world/squeeze): the run keeps where the rocket
// is in it, moving as the body does, squeezed by the height it's at.
import type { Tuning } from '../tune'
import { altitude, launch, length, pace, step, type Body, type Craft, type End, type Input } from './physics'
import { Effects } from './effects'
import { Plume, type Nozzle } from './plume'
import { Blast } from './blast'
import type { Rgb } from '../../world/picture'
import { Pickups } from './pickups'
import { Catch } from './catch'
import { pieces, type Frame, type Pose } from './pieces'
import { Billows } from './billows'
import { Drops } from './drops'
import { Sky } from './sky'
import { Guard, type Aim } from './guard'
import { Dash, type Side } from './dash'
import { FLIERS } from '../../world/levels/fliers'
import type { Level } from '../../world/levels'
import { squeeze } from '../../world/squeeze'
import { current } from './stack'
import { LANDING, ground } from './landing'
import { height, layout, remaining, type Build } from '../../world/art'
import type { Figures } from '../figures'
import type { FlightView, Focus, Sight } from '../../world/play'

const DT = 1 / 120
const CAN = 3.5     // s of the burning stage's burn a fuel can holds
const STUNG = 0.55  // the share of its speed a hit leaves it
const MISS = 10     // coins a near miss pays, before the height's
const RICHER = 1500 // m up, as drawn, that every coin is worth as much again
const SPIN = 1.2    // rad/s a hit sets it turning, at the hardest knock
const SPARED = 0.5  // s after a knock its defence took when nothing else can hit it
const GLANCE = { shove: 0.4, slow: 0.25 }  // the share of a knock's shove a glance still gives, and of its speed it costs
const RAM = { pay: 10, slow: 0.2, throw: 2.5 }  // a ram: coins a thing smashed pays, the share of speed it costs, × how hard it's thrown
export const SKY_COIN = 5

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
	const catcher = Catch({ pickups: pickups, effects: effects, figures: f })
	const girth = Math.max(...opts.build.stages.map(s => s.d)) / 2
	const sky = Sky({ level: opts.level, seed: opts.seed, busy: opts.tune.sky, girth: girth, lay: pickups.lay })
	const guard = Guard({ figures: f, sky: sky, effects: effects })
	const dash = Dash({ figures: f, laws: opts.tune.laws })
	const craft: Craft = { figures: f, lengths: lengths, seed: opts.seed, laws: opts.tune.laws }
	const frame: Frame = { build: opts.build, figures: f, booster: booster, girth: girth, lengths: lengths }
	// how far the screen reaches round the rocket, as the last step was told
	let sight: Sight = { up: 0, down: 0, side: 0 }
	let body: Body = launch(craft)
	let end: End | null = null
	let taken = 0
	let misses = 0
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
	// Space was pressed to drop a stage, for a ship staged by hand: taken at the next step
	let drop = false
	effects.ignite()
	const first = lit()[0]
	if (first) billows.ignite(Plume.source(first))

	return {
		body: () => body,
		figures: () => f,
		altitude: () => altitude(body, craft),
		end: () => end,
		taken: () => taken,
		misses: () => misses,
		hull: () => hull,
		guard: () => guard.state(),
		jets: () => dash.state(),
		// Q or E: a dash to that side, if the jets have one and it's still flying
		dash: (side: Side) => !end && body.left && dash.go(side),
		// Space: drop the stage, if it's staged by hand and there's one above to light
		stage() {
			if (!end && f.manual && body.tanks.stage < f.stages.length - 1) drop = true
		},
		// a stage staged by hand is dry and waiting for Space
		waiting: () => !end && f.manual && body.tanks.stage < f.stages.length - 1 && body.tanks.fuel <= 0,
		// aim: where the turret's pointed, if it's fitted, and whether it's firing
		step(dt: number, input: Input, seeing: Sight, aim: Aim) {
			sight = seeing
			carry += Math.min(dt, 0.1) * warp()
			while (carry >= DT) {
				carry -= DT
				// a wreck stays where it fell, and a landed ship where it stands
				if (end?.kind !== 'crashed' && end?.kind !== 'landed') {
					const was = body
					const next = step(body, craft, end ? STILL : input, DT, drop)
					drop = false
					if (!(end && next.end?.kind === 'crashed')) body = next.body
					if (next.events.staged) shed(was, true)
					else if (next.events.dropped) shed(was, false)
					const across = end ? 0 : dash.step(DT)
					const { rx, ry } = axes(body)
					dashed = { x: dashed.x + rx * across, y: dashed.y + ry * across }
					follow(was)
					if (!end && next.end) {
						end = touchdown(next.end)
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
				sky.step(DT, { x: seen.x, y: seen.y, vx: v.x, vy: v.y, pace: pace(body, craft), lift: opts.tune.laws.lift }, sight)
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

	// a landing, placed: on the pad or the spit, or in the lake, which is a wreck however gently
	function touchdown(e: End): End {
		if (e.kind !== 'landed') return e
		const on = ground(body.x)
		if (on === 'lake') {
			effects.splash(foot().x, true)
			return { kind: 'crashed', speed: e.speed, by: 'the lake' }
		}
		return { ...e, on: on }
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

	// how much quicker than real time the flight plays: a ship falling back unlit from high up, so the
	// way home isn't minutes of nothing
	function warp() {
		const quiet = f.flap > 0 && !end && body.vy < 0 && burning.length === 0 && altitude(body, craft) > LANDING.warp.above
		return quiet ? LANDING.warp.by : 1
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

	// where it is as drawn, for working out its pieces; b: the body as it was, for what it shed
	function pose(b = body): Pose {
		return { foot: foot(b), middle: seen, axes: axes(b), v: speed() }
	}

	// what's burning now
	function lit(): Nozzle[] {
		return pieces.nozzles(frame, body, pose(), dash.puffing())
	}

	// what let go in a step, falling from where it was
	function shed(b: Body, stage: boolean) {
		for (const l of pieces.shed(frame, b, pose(b), stage)) drops.add(l.build, l.x, l.y - opts.deck, l.angle, l.vx, l.vy, l.side)
	}

	// what it catches this step: coins pay, a fuel can tops up the tank
	function collect(dt: number) {
		const { ax, ay } = axes(body)
		const got = catcher.step(dt, { foot: foot(), axis: { x: ax, y: ay }, tall: length(body, craft), middle: seen }, sight)
		taken += got.coins * worth(SKY_COIN)
		for (let i = 0; i < got.cans; i++) refuel()
	}

	// what something is worth where the rocket is: more the higher it's got
	function worth(coins: number) {
		return Math.max(1, Math.round(coins * f.coins * (1 + seen.y / RICHER)))
	}

	// whatever the rocket's length touches costs a hull point and most of its speed; then grace,
	// while it blinks and nothing can hit it. With no hull left it breaks up and falls. Its nose or
	// defence may spare it: a ram smashes what it meets head-on (paid, a little slowed), a bubble takes
	// the knock whole, a deflector turns one met head-on into a glancing shove
	function dodge() {
		const a = foot()
		const { ax, ay } = axes(body)
		const tall = length(body, craft)
		const points = Array.from({ length: Math.ceil(tall) + 1 }, (_, i) => ({ x: a.x + ax * Math.min(i, tall), y: a.y + ay * Math.min(i, tall) }))
		const hit = sky.touching(points, girth)
		if (!hit) {
			for (const m of sky.missed(points, girth)) {
				misses++
				taken += worth(MISS)
				effects.sparkle((seen.x + m.x) / 2, (seen.y + m.y) / 2)
			}
			return
		}
		const k = { ...FLIERS[hit.id], knock: FLIERS[hit.id].knock * opts.tune.sky.knock }
		const middle = seen
		// a knock is felt as the drawn rocket's: up high a metre drawn is many real ones
		const rate = squeeze.rate(body.y + opts.deck)
		const d = Math.hypot(middle.x - hit.x, middle.y - hit.y) || 1
		const away = { x: (middle.x - hit.x) / d, y: (middle.y - hit.y) / d }
		effects.struck((middle.x + hit.x) / 2, (middle.y + hit.y) / 2, k.bits)
		const cost = guard.knock({ x: ax, y: ay }, { x: -away.x, y: -away.y })
		// a rammed thing is thrown by the ram, however hard the sky is tuned to shove back
		const thrown = cost === 'ram' ? FLIERS[hit.id].knock * RAM.throw : k.knock * 0.5
		sky.strike(hit, { x: -away.x * thrown, y: -away.y * thrown })
		if (cost === 'ram') {
			effects.struck(hit.x, hit.y, k.bits)
			taken += worth(RAM.pay)
			body = { ...body, vx: body.vx * (1 - RAM.slow), vy: body.vy * (1 - RAM.slow) }
			grace = SPARED
			return
		}
		if (cost === 'bubble') {
			grace = SPARED
			return
		}
		if (cost === 'glance') {
			body = { ...body, vx: body.vx * (1 - GLANCE.slow) + away.x * k.knock * GLANCE.shove / rate, vy: body.vy * (1 - GLANCE.slow) + away.y * k.knock * GLANCE.shove / rate }
			grace = SPARED
			return
		}
		// shoved away from it, and set turning: which way depends on which side it came from
		const side = Math.sign(away.x * ay - away.y * ax) || 1
		body = { ...body, vx: body.vx * STUNG + away.x * k.knock / rate, vy: body.vy * STUNG + away.y * k.knock / rate, spin: body.spin + side * SPIN * Math.min(1, k.knock / 15) }
		hull -= 1
		grace = f.grace
		if (hull > 0) return
		end = { kind: 'crashed', speed: Math.hypot(body.vx, body.vy), by: k.name }
		const flung = blast.go({ x: seen.x, y: seen.y, angle: body.angle }, speed(), length(body, craft), remaining(opts.build, body.tanks.stage, body.tanks.strapped))
		for (const f of flung) drops.fling(f.build, { ...f.at, y: f.at.y - opts.deck }, f.v)
	}

	// a fuel can tops up the stage that's burning, or the last one if it's dry
	function refuel() {
		const stage = current(f, body.tanks)
		if (!stage) return
		body = { ...body, tanks: { ...body.tanks, fuel: Math.min(stage.fuel, body.tanks.fuel + stage.fuel / stage.burns * CAN * f.can) }, dry: 0 }
	}
}

export type Run = ReturnType<typeof Run>
