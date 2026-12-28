// The game: progress, the hangar where rockets are bought and upgraded, and a flight once
// it's launched. The server is the browser's storage: loaded once, written on change.
import { computed, reactive, ref, shallowRef, watch } from 'vue'
import { art, type Ship } from './ship'
import { Hangar } from './hangar'
import { current } from './flight/stack'
import { KEY, SaveError, fresh, parse, type Save } from './save'
import { balance } from './balance'
import { Run } from './flight/run'
import type { Input } from './flight/physics'
import type { Play, Point, Sight } from '../world/play'
import type { Side } from './flight/dash'
import { pad } from '../world/art'
import { levels, zone } from '../world/levels'
import { squeeze } from '../world/squeeze'
import { isRocket, needs } from './rockets'
import { brought } from './fit'
import { TREE, rivals } from './tree'
import { LEVELS, part } from './parts'
import { Tune } from './tune'

// TEMP(2026-12-13): one level until the Moon's reached; then the level is the player's progress
const LEVEL = levels[0]
// every rocket's numbers held to the rules, as the game loads (balance.ts)
balance()

export type Phase = 'pad' | 'flight' | 'result'

// what a flight earned, and how it ended
export type Result = {
	kind: 'spent' | 'crashed' | 'returned' | 'landed' | 'home'
	apogee: number
	height: number   // coins for the height reached
	sky: number      // coins caught on the way
	total: number    // what was banked: all of it, or half if it ended in pieces
	best: boolean    // a new record
	time: number
	by: string | null  // what brought it down, if something in the sky did
}

// coins for height, as far as it was drawn: every screen climbed pays more than the last
export const pay = (apogee: number) => Math.round(0.05 * squeeze.view(Math.max(0, apogee)) ** 1.4)
// s after the end the result comes up: a wreck is seen to go up, and burns on behind it
const SETTLE = { crashed: 0.45, landed: 1 }
// × what a flight banks, by how it ended: a wreck keeps half (and what insurance covers), a ship
// brought back down whole more, most on its own pad
const KEEP: Record<Result['kind'], (cover: number) => number> = {
	spent: () => 1, returned: () => 1, crashed: cover => 0.5 + cover, landed: () => 1.5, home: () => 2,
}
export type { Offer } from './hangar'

export function Game() {
	const state = reactive<Save>(fresh())
	const tune = Tune()
	const hangar = Hangar({ state: state, tune: tune })

	const phase = ref<Phase>('pad')
	const input = reactive<Input>({ up: false, down: false, left: false, right: false })
	// the mouse over the game, in CSS pixels from the window's top left: where a turret aims, and whether
	// it's firing
	const pointer = reactive({ x: 0, y: 0, over: false, down: false })
	// the flight as the panels show it: the stage burning (from 0) and its fuel, as a share of its tank
	const hud = reactive({ alt: 0, speed: 0, stage: 0, fuel: 1, boost: 0, throttle: 1, apogee: 0, sky: 0, dry: 0, hull: 0, misses: 0, zone: '', ammo: null as number | null, charges: null as number | null, charging: 0, dashes: null as number | null, recharging: 0, waiting: false })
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
		state.coins += end.total
		if (end.best) state.best = end.apogee
		result.value = end
		phase.value = on === 'return' ? 'pad' : 'result'
		// a return goes straight to the pad, its panels and trees, with the result over it until the next
		// launch or a tree opened
		if (on === 'return') run.value = null
	}
	type Flight = ReturnType<typeof Run>
	// out of fuel, and not a ship that lands itself: all that's left is to glide, or go again
	const spent = (r: Flight) => r.body().dry > 0 && r.figures().flap === 0
	// what a flight would bank as it stands: how it ended, or that it's being brought back
	const tally = (r: Flight): Result => {
		const end = r.end()
		const kind: Result['kind'] = spent(r) ? 'spent' : !end ? 'returned' : end.kind === 'landed' ? (end.on === 'pad' ? 'home' : 'landed') : end.kind
		const apogee = r.body().apogee
		const height = pay(apogee)
		const sky = r.taken()
		return { kind: kind, apogee: apogee, height: height, sky: sky, total: Math.round((height + sky) * KEEP[kind](r.figures().cover)), best: apogee > state.best, time: r.body().t, by: kind === 'crashed' ? end?.by ?? null : null }
	}
	watch(() => hangar.ui.open, open => {
		if (open && phase.value === 'pad') result.value = null
	})

	const tick = (dt: number, sight: Sight, point: Point) => {
		const r = run.value
		if (!r) return
		const flying = phase.value === 'flight'
		const aim = { at: pointer.over ? point(pointer.x, pointer.y) : null, firing: flying && pointer.down }
		r.step(dt, flying ? input : { up: false, down: false, left: false, right: false }, sight, aim)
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
		hud.misses = r.misses()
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
		hud.waiting = r.waiting()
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
		best: () => state.best,
		tick: tick,
	}

	return {
		state: state,
		tune: tune,
		hangar: hangar,
		phase: phase,
		input: input,
		pointer: pointer,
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
			const now = hangar.now.value
			if (now.refusal) throw new Error(`Game: launching a ship that can't fly (${now.refusal.reason})`)
			hangar.clear()
			result.value = null
			pointer.down = false
			flights++
			ended = 0
			run.value = Run({ figures: now.figures, build: now.build, deck: pad(art(now.ship.pad)).deck, thrown: pad(art(now.ship.pad)).thrown, seed: flights * 977 + Math.floor(state.best), level: LEVEL, tune: tune.now })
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
		// done with a flight that's over: banked, if it isn't yet, and back on the pad
		leave() {
			if (phase.value === 'flight') return finish('return')
			run.value = null
			result.value = null
			phase.value = 'pad'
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
			hangar.trial.value = structuredClone(ship)
		},
	}
}

export type Game = ReturnType<typeof Game>
