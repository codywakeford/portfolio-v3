// The game: progress, the hangar where the ship is researched and put together, and a flight once
// it's launched. The server is the browser's storage: loaded once, written on change.
import { reactive, ref, shallowRef, watch } from 'vue'
import { art } from './ship'
import { Hangar } from './hangar'
import { current } from './flight/stack'
import { KEY, SaveError, fresh, parse, type Save } from './save'
import { Run } from './flight/run'
import type { Input } from './flight/physics'
import type { Play } from '../world/play'
import { pad } from '../world/art'

export type Phase = 'pad' | 'flight' | 'result'

// what a flight earned, and how it ended
export type Result = {
	kind: 'spent' | 'crashed' | 'stuck'
	apogee: number
	height: number   // coins for the height reached
	sky: number      // coins caught on the way
	total: number    // what was banked: all of it, or half if it ended in pieces
	best: boolean    // a new record
	time: number
}

// coins for height: generous low down, less a metre as the numbers grow
export const pay = (apogee: number) => Math.round(Math.max(0, apogee) ** 0.85)
// how long after the end the result comes up: a wreck burns a moment; a spent rocket has already
// had its second
const SETTLE = { spent: 0.3, crashed: 1.2, stuck: 0.3 }
export type { Offer, Mode } from './hangar'

export function Game() {
	const state = reactive<Save>(fresh())
	const hangar = Hangar({ state: state })

	const phase = ref<Phase>('pad')
	const input = reactive<Input>({ up: false, down: false, left: false, right: false })
	// the flight as the panels show it: the stage burning (from 0) and its fuel, as a share of its tank
	const hud = reactive({ alt: 0, speed: 0, stage: 0, fuel: 1, boost: 0, throttle: 1, apogee: 0, sky: 0, dry: 0 })
	const result = ref<Result | null>(null)
	const run = shallowRef<ReturnType<typeof Run> | null>(null)
	let ended = 0
	let flights = 0

	// a flight's end, banked once the wreck has settled
	const finish = () => {
		const r = run.value
		const end = r?.end()
		if (!r || !end) throw new Error('Game: finishing a flight that hasn\'t ended')
		const apogee = r.body().apogee
		const height = end.kind === 'stuck' ? 0 : pay(apogee)
		const sky = r.taken()
		const total = Math.round((height + sky) * (end.kind === 'crashed' ? 0.5 : 1))
		const best = apogee > state.best
		state.coins += total
		if (best) state.best = apogee
		result.value = { kind: end.kind, apogee: apogee, height: height, sky: sky, total: total, best: best, time: r.body().t }
		phase.value = 'result'
	}

	const tick = (dt: number) => {
		const r = run.value
		if (!r) return
		r.step(dt, phase.value === 'flight' ? input : { up: false, down: false, left: false, right: false })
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
		const end = r.end()
		if (phase.value === 'flight' && end) {
			ended += dt
			if (ended >= SETTLE[end.kind] && (end.kind !== 'crashed' || r.settled())) finish()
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
		hangar: hangar,
		phase: phase,
		input: input,
		hud: hud,
		result: result,
		play: play,
		// light it: the ship as it stands, with coins up as far as it might reach. A ship that can't
		// fly says why on the launch button, which is never offered
		launch() {
			if (phase.value !== 'pad') throw new Error(`Game: launching from ${phase.value}`)
			const now = hangar.now.value
			if (now.refusal) throw new Error(`Game: launching a ship that can't fly (${now.refusal.reason})`)
			hangar.clear()
			flights++
			ended = 0
			const reach = Math.max(state.best, now.prediction.apogee) * 1.4 + 30
			run.value = Run({ figures: now.figures, build: now.build, deck: pad(art(state.ship.pad)).deck, seed: flights * 977 + Math.floor(state.best), reach: reach })
			phase.value = 'flight'
		},
		// back to the pad, ready for Space
		back() {
			run.value = null
			result.value = null
			phase.value = 'pad'
		},
		// Esc mid-flight: nothing banked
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
		// dev only: coins to try the research before earning them
		grant(coins: number) {
			state.coins += coins
		},
	}
}

export type Game = ReturnType<typeof Game>
