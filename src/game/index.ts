// The game at the pad: progress, the rocket as fitted, what each part in a tree offers, and the
// hangar's hover and open tree. The server is the browser's storage: loaded once, written on change.
import { computed, reactive, watch } from 'vue'
import { LEVELS, part, upgradeCost, type Slot } from './parts'
import { build, figures, fit, type Loadout } from './rocket'
import { predict } from './predict'
import { KEY, SaveError, fresh, parse, type Save } from './save'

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
	})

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

	return {
		state: state,
		ui: ui,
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
