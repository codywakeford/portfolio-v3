// The game at the pad: progress, the rocket as fitted, what each part in a tree offers, and the
// hangar's hover and open tree. The server is the browser's storage: loaded once, written on change.
import { computed, reactive, ref, shallowRef, watch } from 'vue'
import { LEVELS, part, upgradeCost, type Slot } from './parts'
import { art, build, figures, fit, type Loadout } from './rocket'
import { predict } from './predict'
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
// what clicking a part in a tree would do
export type Offer =
	| { kind: 'locked', needs: string }
	| { kind: 'buy', cost: number, afford: boolean }
	| { kind: 'fit' }
	| { kind: 'upgrade', cost: number, afford: boolean }
	| { kind: 'max' }

export function Game() {
	const state = reactive<Save>(fresh())
	const ui = reactive({
		open: null as Slot | null,     // the slot whose tree is open
		preview: null as string | null, // the part hovered in it
		hover: null as Slot | null,     // the slot hovered on the pad
	})

	const phase = ref<Phase>('pad')
	const input = reactive<Input>({ up: false, down: false, left: false, right: false })
	const hud = reactive({ alt: 0, speed: 0, fuel: 1, throttle: 1, apogee: 0, sky: 0, dry: 0 })
	const result = ref<Result | null>(null)
	const run = shallowRef<ReturnType<typeof Run> | null>(null)
	let ended = 0
	let flights = 0

	const fitted = (id: string) => {
		const l = state.loadout
		return l.nose === id || l.body === id || l.engine === id || l.fins === id || l.extras.includes(id)
	}

	const offer = (id: string): Offer => {
		const p = part(id)
		const level = state.owned[id]
		if (level === undefined) {
			if (p.parent && state.owned[p.parent] === undefined) return { kind: 'locked', needs: part(p.parent).name }
			return { kind: 'buy', cost: p.cost, afford: state.coins >= p.cost }
		}
		if (!fitted(id)) return { kind: 'fit' }
		if (level >= LEVELS) return { kind: 'max' }
		const cost = upgradeCost(p, level)
		return { kind: 'upgrade', cost: cost, afford: state.coins >= cost }
	}

	// the rocket as it would be after taking an offer: what the stats panel compares against
	const after = (id: string): { loadout: Loadout, owned: Save['owned'] } | null => {
		const o = offer(id)
		if (o.kind === 'locked' || o.kind === 'max') return null
		if (o.kind === 'upgrade') return { loadout: state.loadout, owned: { ...state.owned, [id]: (state.owned[id] ?? 0) + 1 } }
		return { loadout: fit(state.loadout, id), owned: { ...state.owned, [id]: state.owned[id] ?? 0 } }
	}

	const now = computed(() => {
		const f = figures(state.loadout, state.owned)
		return { figures: f, prediction: predict(f) }
	})
	const preview = computed(() => {
		const next = ui.preview ? after(ui.preview) : null
		if (!next) return null
		const f = figures(next.loadout, next.owned)
		return { figures: f, prediction: predict(f) }
	})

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
		const f = now.value.figures
		hud.alt = Math.max(0, r.altitude())
		hud.speed = Math.hypot(b.vx, b.vy)
		hud.fuel = f.fuel > 0 ? b.fuel / f.fuel : 0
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
		rocket: () => build(state.loadout),
		pad: () => art(state.loadout.pad),
		mark: piece => {
			const slot = piece === 'tank' ? 'body' : piece
			return ui.open === slot ? 'open' : ui.hover === slot ? 'hover' : null
		},
		flight: () => run.value?.view() ?? null,
		focus: () => run.value?.focus() ?? null,
		best: () => state.best,
		tick: tick,
	}

	return {
		state: state,
		ui: ui,
		phase: phase,
		input: input,
		hud: hud,
		result: result,
		play: play,
		// light it: the rocket as fitted, with coins up as far as it might reach
		launch() {
			if (phase.value !== 'pad') throw new Error(`Game: launching from ${phase.value}`)
			ui.open = null
			ui.preview = null
			ui.hover = null
			flights++
			ended = 0
			const reach = Math.max(state.best, now.value.prediction.apogee) * 1.4 + 30
			run.value = Run({ figures: now.value.figures, build: build(state.loadout), deck: pad(art(state.loadout.pad)).deck, seed: flights * 977 + Math.floor(state.best), reach: reach })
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
		now: now,
		preview: preview,
		art: computed(() => build(state.loadout)),
		offer: offer,
		fitted: fitted,
		// take what a part offers; the UI only offers what can be taken
		take(id: string) {
			const o = offer(id)
			if (o.kind === 'buy') {
				if (!o.afford) throw new Error(`Game: can't afford ${id}`)
				state.coins -= o.cost
				state.owned[id] = 0
				state.loadout = fit(state.loadout, id)
			}
			else if (o.kind === 'fit') state.loadout = fit(state.loadout, id)
			else if (o.kind === 'upgrade') {
				if (!o.afford) throw new Error(`Game: can't afford upgrading ${id}`)
				state.coins -= o.cost
				state.owned[id] = (state.owned[id] ?? 0) + 1
			}
			else throw new Error(`Game: ${id} offers nothing (${o.kind})`)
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
		// dev only: coins to try the trees before flight exists
		grant(coins: number) {
			state.coins += coins
		},
	}
}

export type Game = ReturnType<typeof Game>
