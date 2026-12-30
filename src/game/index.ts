// The game: progress, the hangar where rockets are bought and upgraded, and a flight once
// it's launched. The server is the browser's storage: loaded once, written on change.
import { computed, reactive, ref, shallowRef, watch } from 'vue'
import { art, type Ship } from './ship'
import { Hangar } from './hangar'
import { current } from './flight/stack'
import { KEY, SaveError, fresh, parse, type Save } from './save'
import { balance } from './balance'
import { Run, type Call } from './flight/run'
import type { Input } from './flight/physics'
import type { Play, Point, Sight } from '../world/play'
import type { Side } from './flight/dash'
import { LANDING } from './flight/landing'
import { pad } from '../world/art'
import { levels, zone } from '../world/levels'
import { squeeze } from '../world/squeeze'
import { lineage, isRocket, needs, rocket, type GoalId } from './rockets'
import { pay } from './pay'
import { brought } from './fit'
import { TREE, rivals } from './tree'
import { LEVELS, PARTS, part } from './parts'
import { Sound } from './sound'
import { Tune, type Tuning } from './tune'

// TEMP(2026-12-13): one level until the Moon's reached; then the level is the player's progress
const LEVEL = levels[0]
// every rocket's numbers held to the rules, as the game loads (balance.ts)
balance()

// a ship with flaps on its way down: m to the pad (right positive), whether it's over it, how fast it's
// falling and how fast it may touch down, and whether it's time to light the engine
export type Home = { off: number, over: boolean, fall: number, soft: number, light: boolean }
const LIGHT = 130   // m: under this a falling ship had better be burning

// a borrowed flight's sky is an easy one: it's there to show someone the way up, not to stop them
// mends: s it takes to patch up a point of hull by itself
const LOAN = { hard: 0.25, rest: 2.6, mends: 5 }
const kinder = (t: Tuning): Tuning => ({ ...t, sky: { ...t.sky, hard: t.sky.hard * LOAN.hard, rest: t.sky.rest * LOAN.rest } })

export type Phase = 'pad' | 'flight' | 'result'

// what a flight earned, and how it ended
export type Result = {
	kind: 'spent' | 'crashed' | 'returned' | 'landed' | 'home' | 'moon'
	apogee: number
	height: number   // coins for the height reached
	sky: number      // coins caught on the way
	total: number    // what was banked: all of it, or half if it ended in pieces
	best: boolean    // a new record
	time: number
	by: string | null  // what brought it down, if something in the sky did
	goal: GoalId | null  // its family's ending, reached for the first time
	lent: boolean      // flown in a borrowed rocket: nothing's banked
}

export { pay }
// s after the end the result comes up: a wreck is seen to go up, and burns on behind it
const SETTLE = { crashed: 0.45, landed: 1, moon: 6.5 }
// the rocket anyone can borrow for a flight, whatever they own
export const LENT = 'moonshot'
// × what a flight banks, by how it ended: a wreck keeps half (and what insurance covers), a ship
// brought back down whole more, most on its own pad
const KEEP: Record<Result['kind'], (cover: number) => number> = {
	spent: () => 1, returned: () => 1, crashed: cover => 0.5 + cover, landed: () => 1.5, home: () => 2, moon: () => 2,
}
// whether a flight that ended so, having got so high, reached a family's goal
const REACHED: Record<GoalId, (kind: Result['kind'], apogee: number) => boolean> = {
	space: (_, apogee) => apogee >= 100_000,
	home: kind => kind === 'home',
	moon: kind => kind === 'moon',
}
export type { Offer } from './hangar'

export function Game() {
	const state = reactive<Save>(fresh())
	const tune = Tune()
	const hangar = Hangar({ state: state, tune: tune })

	const sound = Sound()
	const phase = ref<Phase>('pad')
	const input = reactive<Input>({ up: false, down: false, turn: 0 })
	// the mouse over the game, in CSS pixels from the window's top left: where a turret aims, and whether
	// it's firing
	const pointer = reactive({ x: 0, y: 0, over: false, down: false })
	// played by touch: the turret aims itself
	const touch = ref(false)
	// a flight held still, till the player's back
	const paused = ref(false)
	// the flight as the panels show it: the stage burning (from 0) and its fuel, as a share of its tank
	const hud = reactive({ alt: 0, speed: 0, stage: 0, fuel: 1, boost: 0, throttle: 1, apogee: 0, sky: 0, dry: 0, hull: 0, zone: '', ammo: null as number | null, charges: null as number | null, charging: 0, dashes: null as number | null, recharging: 0, clean: false, window: 0, chain: 0, left: 0, view: 0, surge: 0, calls: [] as Call[], home: null as Home | null })
	const result = ref<Result | null>(null)
	const run = shallowRef<ReturnType<typeof Run> | null>(null)
	let ended = 0
	let flights = 0

	// a flight's end, banked: once the wreck has settled, or at once when the player returns (Esc). A
	// flight that has already ended is banked as it ended, so Esc never spares a crash its loss. One that
	// ran dry is out of fuel however its glide ends, and keeps all it earned
	const finish = (on: 'end' | 'return') => {
		const r = run.value
		if (!r) throw new Error('Game: finishing with no flight')
		if (on === 'end' && !r.end()) throw new Error('Game: finishing a flight that hasn\'t ended')
		const end = tally(r)
		if (!end.lent) {
			state.coins += end.total
			if (end.best) state.best = end.apogee
			if (end.goal) state.goals.push(end.goal)
		}
		result.value = end
		phase.value = on === 'return' ? 'pad' : 'result'
		// a return goes straight to the pad, its panels and trees, with the result over it until the next
		// launch or a tree opened
		if (on === 'return') run.value = null
		if (on === 'return') sound.quiet()
	}
	type Flight = ReturnType<typeof Run>
	// out of fuel, and not a ship that lands itself: all that's left is to glide, or go again
	const spent = (r: Flight) => r.body().dry > 0 && r.figures().flap === 0
	// what a flight would bank as it stands: how it ended, or that it's being brought back
	const tally = (r: Flight): Result => {
		const end = r.end()
		const kind: Result['kind'] = end?.kind === 'moon' ? 'moon' : spent(r) ? 'spent' : !end ? 'returned' : end.kind === 'landed' ? (end.on === 'pad' ? 'home' : 'landed') : end.kind
		const apogee = r.body().apogee
		const height = pay(apogee)
		const sky = r.taken()
		const lent = hangar.loan.value !== null
		const goal = lineage(rocket(hangar.flying.value).lineage).goal?.id ?? null
		const got = goal !== null && !lent && !state.goals.includes(goal) && REACHED[goal](kind, apogee)
		return { kind: kind, apogee: apogee, height: height, sky: sky, total: Math.round((height + sky) * KEEP[kind](r.figures().cover)), best: !lent && apogee > state.best, time: r.body().t, by: kind === 'crashed' ? end?.by ?? null : null, goal: got ? goal : null, lent: lent }
	}
	watch(() => hangar.ui.open, open => {
		if (open && phase.value === 'pad') result.value = null
	})

	const tick = (dt: number, sight: Sight, point: Point) => {
		const r = run.value
		if (!r || paused.value) return
		const flying = phase.value === 'flight'
		const aim = touch.value ? 'self' as const : { at: pointer.over ? point(pointer.x, pointer.y) : null, firing: flying && pointer.down }
		r.step(dt, flying ? input : { up: false, down: false, turn: 0 }, sight, aim)
		const b = r.body()
		const f = hangar.now.value.figures
		const stage = current(f, b.tanks)
		hud.alt = Math.max(0, r.altitude())
		hud.speed = Math.hypot(b.vx, b.vy)
		hud.stage = b.tanks.stage
		hud.fuel = stage && stage.fuel > 0 ? b.tanks.fuel / stage.fuel : 0
		hud.boost = f.boosters && b.tanks.strapped ? b.tanks.boost / f.boosters.fuel : 0
		hud.throttle = b.throttle
		hud.apogee = b.apogee
		hud.sky = r.taken()
		hud.dry = b.dry
		hud.hull = r.hull()
		hud.zone = zone(LEVEL, hud.alt).name
		const guard = r.guard()
		hud.ammo = guard.ammo
		hud.charges = guard.charges
		hud.charging = guard.charging
		const jets = r.jets()
		hud.dashes = jets.dashes
		hud.recharging = jets.charging
		hud.clean = r.clean()
		hud.window = b.tanks.stage < f.stages.length - 1 ? f.window : 0
		hud.view = squeeze.view(hud.alt)
		hud.surge = b.surge
		hud.home = f.flap > 0 && b.left && b.vy < 0 && !r.end() ? { off: -r.across(), over: Math.abs(r.across()) <= LANDING.pad, fall: -b.vy, soft: LANDING.soft * f.soft, light: hud.alt < LIGHT && b.throttle < 0.3 && -b.vy > LANDING.soft * f.soft } : null
		const tricks = r.tricks()
		hud.chain = tricks.chain
		hud.left = tricks.left
		if (r.calls().length !== hud.calls.length) hud.calls = [...r.calls()]
		for (const n of r.noises()) sound.play(n)
		const loud = r.end() || stage === null || b.tanks.fuel <= 0 ? 0 : b.throttle
		sound.engine(loud, hud.surge, Math.min(1, hud.alt / 60_000))
		const end = r.end()
		// the result's up as soon as there's nothing left to burn, and down again if a can's caught
		if (phase.value === 'flight' && !end) result.value = spent(r) ? tally(r) : null
		if (phase.value === 'flight' && end) {
			ended += dt
			if (ended >= SETTLE[end.kind]) finish('end')
		}
	}

	const play: Play = {
		rocket: () => (hangar.preview.value ?? hangar.now.value).build,
		pad: () => art((hangar.preview.value ?? hangar.now.value).ship.pad),
		ppm: () => hangar.ppm.value,
		mark: hangar.mark,
		flight: () => run.value?.view() ?? null,
		focus: () => run.value?.focus() ?? null,
		// the line to beat is only drawn in flight, so it never crosses the writing
		best: () => phase.value === 'flight' ? state.best : 0,
		tick: tick,
	}

	return {
		state: state,
		sound: sound,
		tune: tune,
		hangar: hangar,
		phase: phase,
		input: input,
		pointer: pointer,
		touch: touch,
		paused: paused,
		pause() {
			if (phase.value === 'pad' || paused.value) return
			paused.value = true
			sound.quiet()
		},
		resume() {
			paused.value = false
			sound.wake()
		},
		hud: hud,
		// a turret's fitted to what's flying: the mouse aims it
		armed: computed(() => (run.value?.figures().turret ?? null) !== null),
		result: result,
		// whether a flight is in the sky to show (a returned one's result shows over the pad)
		flying: computed(() => run.value !== null),
		play: play,
		// light it: the ship as it stands. A ship that can't
		// fly says why on the launch button, which is never offered
		launch() {
			if (phase.value !== 'pad') throw new Error(`Game: launching from ${phase.value}`)
			sound.wake()
			hud.calls = []
			const now = hangar.now.value
			if (now.refusal) throw new Error(`Game: launching a ship that can't fly (${now.refusal.reason})`)
			hangar.clear()
			result.value = null
			pointer.down = false
			paused.value = false
			flights++
			ended = 0
			run.value = Run({ figures: now.figures, build: now.build, deck: pad(art(now.ship.pad)).deck, thrown: pad(art(now.ship.pad)).thrown, seed: flights * 977 + Math.floor(state.best), level: LEVEL, tune: hangar.loan.value ? kinder(tune.now) : tune.now, best: hangar.loan.value ? Infinity : state.best, mends: hangar.loan.value ? LOAN.mends : null })
			phase.value = 'flight'
		},
		// Q or E in flight: a dash to that side, if the jets have one ready
		dash(side: Side) {
			if (phase.value !== 'flight' || !run.value) throw new Error(`Game: dashing from ${phase.value}`)
			run.value.dash(side)
		},
		// Space in flight: drop the stage, on a ship staged by hand
		stage() {
			if (phase.value !== 'flight' || !run.value) throw new Error(`Game: staging from ${phase.value}`)
			run.value.stage()
		},
		// whether there's nothing left to fly: broken up, down, or out of fuel and gliding
		over: () => phase.value === 'result' || phase.value === 'flight' && run.value !== null && (run.value.end() !== null || spent(run.value)),
		// dev only: a flight put at a height
		jump(alt: number) {
			run.value?.jump(alt)
		},
		// a borrowed rocket, fitted with everything it can have, on the pad until it's handed back
		borrow() {
			if (phase.value !== 'pad') throw new Error(`Game: borrowing from ${phase.value}`)
			hangar.clear()
			result.value = null
			state.borrowed = true
			hangar.loan.value = { id: LENT, owned: Object.fromEntries(PARTS.map(p => [p.id, LEVELS])) }
		},
		// and your own back on it
		handBack() {
			result.value = null
			hangar.loan.value = null
		},
		// done with a flight that's over: banked, if it isn't yet, and back on the pad
		leave() {
			if (phase.value === 'flight') return finish('return')
			run.value = null
			result.value = null
			phase.value = 'pad'
			sound.quiet()
		},
		// Esc mid-flight: come home with what it got, to the pad with the result shown over it
		land() {
			if (phase.value !== 'flight') throw new Error(`Game: returning from ${phase.value}`)
			finish('return')
		},
		// dev only: a flight dropped for another ship to be tried, nothing banked
		abandon() {
			run.value = null
			result.value = null
			phase.value = 'pad'
		},
		// read the save from the browser and keep it written; a broken save is kept aside and said
		load(storage: Storage) {
			const text = storage.getItem(KEY)
			if (text !== null) {
				try {
					Object.assign(state, parse(text))
				}
				catch (error) {
					if (!(error instanceof SaveError)) throw error
					storage.setItem(`${KEY}.broken`, text)
					console.error(`The launch save couldn't be read (${error.message}); it's kept as ${KEY}.broken and the game starts fresh.`)
				}
			}
			watch(state, () => storage.setItem(KEY, JSON.stringify(state)), { deep: true })
		},
		// dev only: back to a fresh save, to try the early rockets again; whatever's flying is dropped
		reset() {
			run.value = null
			result.value = null
			phase.value = 'pad'
			hangar.clear()
			hangar.trial.value = null
			hangar.loan.value = null
			Object.assign(state, fresh())
		},
		// dev only: coins to try the tree before earning them
		grant(coins: number) {
			state.coins += coins
		},
		// dev only: everything the choices made so far allow, each part at the top of its levels, over and
		// over until nothing more opens. A rocket that's one of a choice is left for the player to pick,
		// so any of them can be tried: pick one in the tree, then fill again
		everything() {
			for (let more = true; more;) {
				more = false
				for (const n of TREE) {
					const o = hangar.offer(n.id)
					if (o.kind !== 'buy' && o.kind !== 'upgrade') continue
					if (rivals(n.id).length > 0) continue
					more = true
					if (!isRocket(n.id)) {
						state.owned[n.id] = part(n.id).step ? LEVELS : 0
						continue
					}
					for (const p of brought(n.id)) if (!(p in state.owned)) state.owned[p] = 0
					state.rockets.push(n.id)
				}
			}
		},
		// dev only: a ship put on the pad as it is, its parts (and the staging it needs) owned
		test(ship: Ship) {
			if (phase.value !== 'pad') throw new Error(`Game: testing a ship from ${phase.value}`)
			for (const id of needs(ship)) if (!(id in state.owned)) state.owned[id] = 0
			hangar.clear()
			hangar.loan.value = null
			hangar.trial.value = structuredClone(ship)
		},
	}
}

export type Game = ReturnType<typeof Game>
