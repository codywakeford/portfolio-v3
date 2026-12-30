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
import { Gunner } from './gunner'
import { Dash, type Side } from './dash'
import { SURGE, Tricks, type Done } from './tricks'
import { Weather } from './weather'
import { Trail } from './trail'
import { found } from '../pay'
import { FLIERS, LARGER } from '../../world/levels/fliers'
import { sky as airAt, zone, type Level } from '../../world/levels'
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
const RAM = { pay: 7, slow: 0.2, throw: 2.5 }  // a ram: coins a thing smashed pays, the share of speed it costs, × how hard it's thrown
export const SKY_COIN = 5
const CLEAN = 40    // coins a clean staging pays, before the height's
const SLIM = 0.72   // of its half-width a rocket can be hit on: a graze isn't a hit
const DOCK = 15     // m from a space station it can be refuelled from
const SPACE = 100_000  // m: where the sky's said to stop
// how long time all but stops for, and how slowly it goes meanwhile: a hit is felt, not only seen
const JOLT = { hit: 0.09, smash: 0.05, end: 0.22, slow: 0.12 }
const MEND = 2      // fuel cans between spanners, while the hull's hurt

// something worth saying over the flight, as it happens
export type Call = { id: number, kind: 'trick' | 'band' | 'space' | 'good' | 'bad', text: string, coins: number }
// a sound to make
export type Noise = 'coin' | 'can' | 'mend' | 'hit' | 'smash' | 'close' | 'stage' | 'drop' | 'dash' | 'thunder' | 'crash' | 'band' | 'arrive'

// what's kept so cold the air freezes on it
const COLD = ['hydrogen', 'methane', 'alcohol', 'kerosene']

// what blackens the foot of a rocket, and s of it till it's as black as it gets
const SOOT = ['sugar', 'powder', 'perchlorate', 'kerosene', 'hypergolic']
const SOOTY = 22

const STILL: Input = { up: false, down: false, turn: 0 }

// best: m, the record it sets out to beat, and so which bands of the sky are new to it
// deck: m the pad stands the rocket up; thrown: what a launch throws up off it, dust or steam
// tune: the laws it flies under and how busy the sky is, read live so a dev change is felt mid-flight
export function Run(opts: { figures: Figures, build: Build, deck: number, thrown: Rgb, seed: number, level: Level, tune: Tuning, best: number, mends: number | null }) {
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
	const sky = Sky({ level: opts.level, seed: opts.seed, busy: opts.tune.sky, girth: girth, lay: l => pickups.lay({ ...l, spanners: mending(l.cans) }) })
	const guard = Guard({ figures: f, sky: sky, effects: effects, shot: () => did(tricks.link('smash') ?? { surge: 0, times: 1, text: 'Hit' }, RAM.pay) })
	const gunner = Gunner()
	const dash = Dash({ figures: f, laws: opts.tune.laws })
	const tricks = Tricks({ figures: f })
	const weather = Weather({ seed: opts.seed })
	const trail = Trail({ seed: opts.seed })
	const craft: Craft = { figures: f, lengths: lengths, seed: opts.seed, laws: opts.tune.laws }
	const frame: Frame = { build: opts.build, figures: f, booster: booster, girth: girth, lengths: lengths }
	// how far the screen reaches round the rocket, as the last step was told
	let sight: Sight = { up: 0, down: 0, side: 0 }
	let body: Body = launch(craft)
	let end: End | null = null
	let taken = 0
	const calls: Call[] = []
	const noises: Noise[] = []
	let jolt = 0
	let since = 0          // fuel cans since the last spanner
	let band = zone(opts.level, 0)
	let burnt = 0          // s of dirty burning
	let arrived = 0        // s since it reached the Moon
	const docked = new WeakSet<object>()
	let carry = 0
	let patching = 0   // s towards the next point it mends itself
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
	if (f.stages.some(s => COLD.includes(s.exhaust))) effects.frost(seen.x, opts.deck, lengths[0], girth)

	return {
		body: () => body,
		figures: () => f,
		altitude: () => altitude(body, craft),
		end: () => end,
		taken: () => taken,
		// m right of the pad's middle it's drawn
		across: () => seen.x,
		hull: () => hull,
		guard: () => guard.state(),
		jets: () => dash.state(),
		// Q or E: a dash to that side, if the jets have one and it's still flying
		dash(side: Side) {
			if (!end && body.left && dash.go(side)) noises.push('dash')
		},
		// Space: let the stage go, in its last moments of fuel. Before that it's too much to throw away, and
		// nothing happens
		stage() {
			if (clean()) drop = true
		},
		// dev only: put it at a height, whole, to see what's there without the climb
		jump(alt: number) {
			body = { ...body, y: alt - opts.deck, apogee: Math.max(body.apogee, alt - opts.deck) }
			seen = { x: seen.x, y: squeeze.view(alt) }
			dashed = { x: 0, y: 0 }
			shift = { x: 0, y: 0 }
			along = seen.x
			hull = f.health
			grace = 3
		},
		// whether a stage would drop cleanly now
		clean: clean,
		// everything said since it was launched, and every sound since it was last asked
		calls: () => calls,
		noises: () => noises.splice(0),
		tricks: () => tricks.state(),
		arrived: () => arrived,
		// aim: where the turret's pointed, if it's fitted, and whether it's firing; 'self' leaves it to
		// the turret
		step(dt: number, input: Input, seeing: Sight, aim: Aim | 'self') {
			sight = seeing
			jolt = Math.max(0, jolt - dt)
			if (end?.kind === 'moon') arrived += dt
			carry += Math.min(dt, 0.1) * warp() * (jolt > 0 ? JOLT.slow : 1)
			while (carry >= DT) {
				carry -= DT
				// a wreck stays where it fell, and a landed ship where it stands
				if (end?.kind !== 'crashed' && end?.kind !== 'landed' && end?.kind !== 'moon') {
					const was = body
					const cleanly = drop && clean()
					const next = step(body, craft, end ? STILL : input, DT, cleanly)
					drop = false
					if (!(end && next.end?.kind === 'crashed')) body = next.body
					if (next.events.staged) {
						shed(was, true)
						burnt = 0
						noises.push('stage')
						effects.part(foot().x, foot().y, lengths[was.tanks.stage] / 8)
						if (cleanly) {
							const done = tricks.clean()
							did(done, CLEAN)
							effects.ring(foot().x, foot().y)
							// a clean one shakes the damage off with the old stage
							if (hull < f.health) mend()
						}
					}
					else if (next.events.dropped) {
						shed(was, false)
						noises.push('drop')
					}
					const air = blow(DT)
					const across = (end ? 0 : dash.step(DT)) + air * Math.cos(body.angle)
					const { rx, ry } = axes(body)
					dashed = { x: dashed.x + rx * across, y: dashed.y + ry * across }
					follow(was)
					if (!end && next.end) {
						end = touchdown(next.end)
						if (end.kind === 'crashed') {
							noises.push('crash')
							jolt = JOLT.end
							effects.burst(foot().x, foot().y, length(body, craft))
							blast.flash(foot().x, foot().y, length(body, craft))
						}
					}
					if (!end) collect(DT)
					if (!end) reach()
				}
				tricks.step(DT)
				const v = speed()
				const nozzles = end ? [] : lit()
				burning = nozzles
				sky.step(DT, { x: seen.x, y: seen.y, vx: v.x, vy: v.y, pace: pace(body, craft), lift: opts.tune.laws.lift }, sight)
				guard.step(DT, { x: seen.x, y: seen.y, vx: v.x, vy: v.y }, aim === 'self' ? gunner.aim(DT, { x: seen.x, y: seen.y, vx: v.x, vy: v.y }, guard.ready() ? sky.list() : []) : aim, !end)
				grace = Math.max(0, grace - DT)
				// one that patches itself up, a point at a time
				if (opts.mends !== null && !end && hull < f.health) {
					patching += DT
					if (patching >= opts.mends) {
						patching = 0
						mend()
					}
				}
				if (!end && body.left && grace === 0 && !dash.safe()) dodge()
				billows.step(DT, nozzles.length ? Plume.source(nozzles[0]) : null)
				effects.step(DT, nozzles)
				if (nozzles.some(n => SOOT.includes(n.exhaust))) burnt += DT
				trail.step(DT, nozzles, Math.hypot(v.x, v.y) * DT, airAt(opts.level, altitude(body, craft)).air)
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
				soot: Math.min(1, burnt / SOOTY),
				surge: body.surge,
				weather: weather.view(),
				arrived: end?.kind === 'moon' ? arrived : null,
				gone: end?.kind === 'crashed',
				blink: grace > 0 && Math.floor(grace * 8) % 2 === 0,
				radar: f.radar,
				fliers: sky.list().map(s => ({ id: s.id, x: s.x, y: s.y, dir: s.dir, frame: Math.floor((s.t + s.phase) * FLIERS[s.id].fps) % FLIERS[s.id].frames, struck: s.struck })),
				pickups: pickups.live(),
				dots: [...effects.dots(), ...blast.dots(), ...(end?.kind === 'crashed' ? [] : guard.dots(seen, length(body, craft) / 2 + 1.5, { x: axes(body).ax, y: axes(body).ay }))],
				puffs: [...trail.puffs(), ...billows.puffs(), ...blast.puffs()],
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
		// by where it's drawn: high up the sky's squeezed sideways too, so its true x has wandered from there
		const on = ground(foot().x)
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
		if (got.coins) noises.push('coin')
		if (got.cans) {
			noises.push('can')
			effects.pulse(foot().x, foot().y, [1, 0.45, 0.3])
		}
		for (let i = 0; i < got.cans; i++) refuel(CAN * f.can)
		if (got.spanners && hull < f.health) {
			mend()
		}
	}

	function mend() {
		hull++
		noises.push('mend')
		effects.pulse(seen.x, seen.y, [0.45, 1, 0.6])
		say('good', 'Hull mended', 0)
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
		const wide = (opts.build.stages[body.tanks.stage]?.d ?? girth * 2) / 2 * SLIM
		const points = Array.from({ length: Math.ceil(tall) + 1 }, (_, i) => ({ x: a.x + ax * Math.min(i, tall), y: a.y + ay * Math.min(i, tall) }))
		const hit = sky.touching(points, wide)
		if (!hit) {
			for (const m of sky.missed(points, wide)) {
				noises.push('close')
				effects.sparkle((seen.x + m.x) / 2, (seen.y + m.y) / 2)
				did(tricks.link('slip') ?? { surge: 0, times: 1, text: 'Close' }, MISS)
			}
			dock()
			return
		}
		const k = { ...FLIERS[hit.id], knock: FLIERS[hit.id].knock * opts.tune.sky.knock }
		const middle = seen
		// a knock is felt as the drawn rocket's: up high a metre drawn is many real ones
		const rate = squeeze.rate(body.y + opts.deck)
		const d = Math.hypot(middle.x - hit.x, middle.y - hit.y) || 1
		const away = { x: (middle.x - hit.x) / d, y: (middle.y - hit.y) / d }
		effects.struck((middle.x + hit.x) / 2, (middle.y + hit.y) / 2, k.bits)
		const cost = guard.knock({ x: ax, y: ay }, { x: -away.x, y: -away.y }, Math.max(k.size.w, k.size.h))
		// a rammed thing is thrown by the ram, however hard the sky is tuned to shove back
		const thrown = cost === 'ram' ? FLIERS[hit.id].knock * RAM.throw : k.knock * 0.5
		sky.strike(hit, { x: -away.x * thrown, y: -away.y * thrown })
		if (cost === 'ram') {
			smash(hit.x, hit.y, k.bits, thrown)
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
		hurt(k.name)
	}

	// a hull point gone, to what; and with the last of them, the rocket
	function hurt(by: string) {
		hull -= 1
		grace = f.grace
		jolt = JOLT.hit
		tricks.hurt()
		noises.push(hull > 0 ? 'hit' : 'crash')
		if (hull > 0) return
		jolt = JOLT.end
		end = { kind: 'crashed', speed: Math.hypot(body.vx, body.vy), by: by }
		const flung = blast.go({ x: seen.x, y: seen.y, angle: body.angle }, speed(), length(body, craft), remaining(opts.build, body.tanks.stage, body.tanks.strapped))
		for (const f of flung) drops.fling(f.build, { ...f.at, y: f.at.y - opts.deck }, f.v)
	}

	// a trick done: thrown forward, paid, and said
	function did(done: Done, coins: number) {
		const paid = worth(coins) * done.times
		taken += paid
		body = { ...body, surge: Math.min(SURGE, body.surge + done.surge) }
		say('trick', done.text, paid)
	}

	function say(kind: Call['kind'], text: string, coins: number) {
		calls.push({ id: calls.length, kind: kind, text: text, coins: coins })
	}

	// something smashed on the nose: a Brute's combo throws it on, anything else is slowed a little; and
	// with a shock collar, what's close by goes too
	function smash(x: number, y: number, bits: Rgb, thrown: number) {
		effects.struck(x, y, bits)
		noises.push('smash')
		jolt = JOLT.smash
		const done = tricks.link('smash')
		if (!done) body = { ...body, vx: body.vx * (1 - RAM.slow), vy: body.vy * (1 - RAM.slow) }
		did(done ?? { surge: 0, times: 1, text: 'Smash' }, RAM.pay)
		if (f.shock <= 0) return
		effects.ring(x, y)
		for (const o of [...sky.list()]) {
			const d = Math.hypot(o.x - x, o.y - y)
			if (o.struck || d > f.shock || d === 0) continue
			effects.struck(o.x, o.y, FLIERS[o.id].bits)
			sky.strike(o, { x: (o.x - x) / d * thrown, y: (o.y - y) / d * thrown })
			did(tricks.link('smash') ?? { surge: 0, times: 1, text: 'Smash' }, RAM.pay)
		}
	}

	// close beside a space station, not into it: its tanks are full again, once
	function dock() {
		if (body.tanks.stage >= f.stages.length) return
		for (const s of sky.list()) {
			if (s.id !== 'station' || s.struck || docked.has(s)) continue
			const size = FLIERS.station.size
			if (Math.abs(s.x - seen.x) > size.w * LARGER / 2 + DOCK || Math.abs(s.y - seen.y) > size.h * LARGER / 2 + DOCK) continue
			docked.add(s)
			refuel(Infinity)
			noises.push('can')
			effects.pulse(foot().x, foot().y, [0.5, 0.8, 1])
			say('good', 'Refuelled by the station', 0)
		}
	}

	// the weather's hand on it: m it's carried sideways this step, and lightning if it finds it
	function blow(dt: number): number {
		if (end || !body.left) return 0
		const did = weather.step(dt, band.weather ?? null, { x: seen.x, y: seen.y, vx: speed().x, girth: girth * SLIM })
		if (did.clap) {
			noises.push('thunder')
			effects.jolt(3)
		}
		if (did.struck && grace === 0 && !dash.safe()) {
			effects.struck(seen.x, seen.y, [0.75, 0.85, 1])
			if (guard.knock({ x: 0, y: 1 }, { x: 1, y: 0 }, Infinity) === 'hull') hurt('lightning')
			else grace = SPARED
		}
		return did.push * dt
	}

	// how far it's got: a new band of the sky, the edge of space, or the Moon
	function reach() {
		const alt = altitude(body, craft)
		const here = zone(opts.level, alt)
		if (here !== band && here.from > band.from) {
			const paid = here.from > opts.best ? found(here.from) : 0
			taken += paid
			say(here.from === SPACE ? 'space' : 'band', here.from === SPACE ? 'The edge of space' : here.name, paid)
			noises.push('band')
		}
		if (here.from > band.from || alt < band.from) band = here
		if (alt < opts.level.destination.alt) return
		end = { kind: 'moon', speed: 0 }
		noises.push('arrive')
	}

	// whether the stage burning could be dropped cleanly: there's one over it, and this one's nearly dry
	function clean(): boolean {
		const stage = current(f, body.tanks)
		return !end && stage !== null && body.tanks.stage < f.stages.length - 1 && body.tanks.fuel > 0 && body.tanks.fuel <= stage.fuel * f.window
	}

	// while the hull's hurt, every so often a spanner beside a fuel can
	function mending(cans: { x: number, y: number }[]) {
		if (!cans.length || hull >= f.health) return []
		since += cans.length
		if (since < MEND) return []
		since = 0
		return [{ x: cans[0].x + (cans[0].x > seen.x ? -13 : 13), y: cans[0].y + 10 }]
	}

	// s of the burning stage's burn put back in it, or the last one's if it's dry
	function refuel(s: number) {
		const stage = current(f, body.tanks)
		if (!stage) return
		body = { ...body, tanks: { ...body.tanks, fuel: Math.min(stage.fuel, body.tanks.fuel + stage.fuel / stage.burns * s) }, dry: 0 }
	}
}

export type Run = ReturnType<typeof Run>
