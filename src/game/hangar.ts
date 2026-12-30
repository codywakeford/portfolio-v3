// The hangar at the pad: the research tree (open in the sky over the rocket: what each node would
// cost, which are closed by the rockets you chose), the rocket on the pad as its research fits it, and
// what's being looked at in the tree, so the panels can show what it would change. A part owned is
// fitted or not: clicking one that isn't puts it on, and right-clicking one takes it off (fit.ts).
import { computed, reactive, ref } from 'vue'
import { LEVELS, at, part, upgradeCost } from './parts'
import { build, refusal, type Ship } from './ship'
import { figures, type Owned } from './figures'
import { predict } from './predict'
import { isRocket, rocket } from './rockets'
import { TREE, closer, done, home, needs } from './tree'
import { aboard, brought, choice, fit, type Fitted } from './fit'
import { height, remaining } from '../world/art'
import { levels } from '../world/levels'
import { PPM } from '../world/camera'
import type { Mark } from '../world/play'
import type { Tune } from './tune'

// what clicking a node of the tree would do
export type Offer =
	| { kind: 'flying' }                                     // the rocket on the pad
	| { kind: 'owned' }                                      // a rocket of yours: fly it instead
	| { kind: 'upgrade', level: number, cost: number, afford: boolean, on: boolean }  // a part of yours, a level up; on: fitted
	| { kind: 'max', on: boolean }                           // a part of yours, as good as it gets
	| { kind: 'buy', cost: number, afford: boolean }
	| { kind: 'locked', needs: string }                      // what's under it isn't yours, or isn't at the top yet
	| { kind: 'closed', by: string }                         // another rocket was chosen under it

export type Inspect = { kind: 'rocket', id: string } | { kind: 'part', id: string }

// the two trees: the rocket's research, opened by clicking it, and the pad's, by clicking the pad
export type Which = 'rocket' | 'pad'

export type HangarState = { coins: number, owned: Owned, rockets: string[], rocket: string, fitted: Fitted, goals: string[] }

// pixels a metre by pace: a faster rocket is drawn smaller, so more of the sky ahead of it shows
const CLOSE: [pace: number, ppm: number][] = [[80, 3.5], [60, 4]]
const near = (pace: number) => CLOSE.find(([from]) => pace >= from)?.[1] ?? PPM

const TOP = levels[0].destination.alt

// the tallest a rocket is drawn on the pad, in pixels: past it the whole world is drawn smaller
const FIT = 250
// and on a phone, where a tall one would fill the sky it has to be flown through
const PHONE = { across: 600, fit: 175 }

// m of sky a narrow screen shows either side of the rocket, about: the way through a hard wall can be
// 46 m off its line (patterns.ts), and has to be in sight to be flown to. And the smallest it's drawn
const ASIDE = 56
const LEAST = 3

// tune: the laws and each rocket's feel, which its figures follow live
export function Hangar(opts: { state: HangarState, tune: Tune }) {
	const state = opts.state
	const tune = opts.tune
	const ui = reactive({
		open: null as Which | null,       // the tree in the sky
		inspect: null as Inspect | null,  // under the pointer
		pointing: null as Which | null,   // the rocket or the pad under the pointer: all of it is traced
	})
	// px across the window: a narrow one shows the world smaller
	const screen = ref(Infinity)
	// dev only: a ship put on the pad as it is, until a rocket is chosen
	const trial = ref<Ship | null>(null)

	// a rocket lent for a flight, with everything on it: whose it is, and the parts it has
	const loan = ref<{ id: string, owned: Owned } | null>(null)

	// a ship as the rocket it's fitted to flies it
	const assess = (ship: Ship, owned: Owned, id: string) => {
		const f = figures(ship, owned, { rocket: id, laws: tune.now.laws, feel: tune.feel(id) })
		const art = build(ship)
		const lengths = art.stages.map((_, i) => height(remaining(art, i, false)))
		return { ship: ship, build: art, figures: f, prediction: predict(f, lengths, tune.now.laws, TOP), refusal: refusal(ship) }
	}
	const fitted = (owned: Owned, f: Fitted = state.fitted) => trial.value ?? fit(state.rocket, owned, f)

	const now = computed(() => loan.value
		? assess(fit(loan.value.id, loan.value.owned), loan.value.owned, loan.value.id)
		: assess(fitted(state.owned), state.owned, state.rocket))
	// what's being looked at instead: a rocket as it would fly, or the pad rocket with a part bought or
	// a level up
	const preview = computed(() => {
		const look = ui.inspect
		if (!look) return null
		const o = offer(look.id)
		if (look.kind === 'rocket') {
			if (o.kind === 'flying') return null
			const owned = { ...Object.fromEntries(brought(look.id).map(id => [id, 0])), ...state.owned }
			return assess(fit(look.id, owned), owned, look.id)
		}
		if (o.kind === 'buy') {
			const owned = { ...state.owned, [look.id]: 0 }
			return assess(fitted(owned), owned, state.rocket)
		}
		// a part of yours not fitted: the ship with it on
		if ((o.kind === 'upgrade' || o.kind === 'max') && !o.on) return assess(fitted(state.owned, wearing(look.id, true)), state.owned, state.rocket)
		if (o.kind === 'upgrade') return assess(fitted(state.owned), { ...state.owned, [look.id]: o.level + 1 }, state.rocket)
		return null
	})

	// what a node is called
	const name = (id: string) => isRocket(id) ? rocket(id).name : part(id).name

	function offer(id: string): Offer {
		if (isRocket(id)) {
			if (state.rocket === id) return { kind: 'flying' }
			if (state.rockets.includes(id)) return { kind: 'owned' }
		}
		// closed first: a branch given up says so, whatever else is true of it
		const taken = closer(id, state.rockets, state.goals)
		if (taken) return { kind: 'closed', by: taken.name }
		const level = state.owned[id]
		if (!isRocket(id) && level !== undefined) {
			const p = part(id)
			const on = choice(p).whose === 'always' || aboard(now.value.ship, id)
			if (!p.step || level >= LEVELS) return { kind: 'max', on: on }
			const cost = price(upgradeCost(p, level))
			return { kind: 'upgrade', level: level, cost: cost, afford: state.coins >= cost, on: on }
		}
		const missing = needs(id).find(n => !done(n, state.owned, state.rockets))
		// owned but not yet at the top of its levels says so, or it reads as not owned at all
		if (missing) return { kind: 'locked', needs: missing in state.owned ? `${name(missing)} at level ${LEVELS}` : name(missing) }
		if (isRocket(id) && !(rocket(id).pad in state.owned)) return { kind: 'locked', needs: name(rocket(id).pad) }
		const cost = price(isRocket(id) ? rocket(id).cost : part(id).cost)
		return { kind: 'buy', cost: cost, afford: state.coins >= cost }
	}

	// what something costs, less the workshop's share
	function price(cost: number) {
		const level = state.owned.workshop
		return level === undefined ? cost : Math.round(cost * (1 - (at(part('workshop'), level).discount ?? 0)))
	}

	// what's fitted with a part of yours put on or taken off: picked for its choice (the rocket's own whose
	// research it is, which needn't be the one on the pad, or every rocket's), or switched on or off.
	// Taken off, a choice is left with nothing picked: the frame's own
	function wearing(id: string, on: boolean): Fitted {
		const f = state.fitted
		const c = choice(part(id))
		if (c.whose === 'always') throw new Error(`Hangar: "${id}" is always there, not fitted`)
		if (c.whose === 'switch') return { ...f, off: on ? f.off.filter(x => x !== id) : [...f.off.filter(x => x !== id), id] }
		const pick = on ? id : null
		if (c.whose === 'all') return { ...f, all: { ...f.all, [c.key]: pick } }
		const whose = home(id)
		if (!whose) throw new Error(`Hangar: "${id}" is a rocket's own piece, but in no rocket's research`)
		return { ...f, rockets: { ...f.rockets, [whose.id]: { ...f.rockets[whose.id], [c.key]: pick } } }
	}

	// put a rocket you own on the pad
	function fly(id: string) {
		if (!state.rockets.includes(id)) throw new Error(`Hangar: flying "${id}", which isn't yours`)
		state.rocket = id
		trial.value = null
		ui.inspect = null
	}

	return {
		ui: ui,
		screen: screen,
		trial: trial,
		loan: loan,
		// the rocket on the pad: the player's, or the one lent
		flying: computed(() => loan.value?.id ?? state.rocket),
		now: now,
		preview: preview,
		offer: offer,
		name: name,
		// how many things in the tree could be bought now
		bargains: computed(() => TREE.filter(n => { const o = offer(n.id); return (o.kind === 'buy' || (o.kind === 'upgrade' && o.on)) && o.afford }).length),
		// pixels a metre on the pad: a tall rocket is drawn smaller, in half-pixel steps so sprites are
		// baked at only a few scales. From the ship as it stands, so a preview never zooms under the pointer
		ppm: computed(() => Math.min(Math.max(LEAST, Math.round(screen.value / 2 / ASIDE * 2) / 2), near(rocket(loan.value?.id ?? state.rocket).pace), Math.floor((screen.value <= PHONE.across ? PHONE.fit : FIT) / Math.max(1, height(now.value.build)) * 2) / 2)),
		// how the world traces a piece of the pad rocket: the one whose part is under the pointer
		mark: (socket: string): Mark => {
			if (ui.pointing) return (socket === 'pad') === (ui.pointing === 'pad') ? 'hover' : null
			const look = ui.inspect
			return look?.kind === 'part' && (socket === `gear.${look.id}` || sockets(now.value.ship, look.id).includes(socket.replace('skirt', 'tank'))) ? 'hover' : null
		},
		toggle(which: Which) {
			ui.open = ui.open === which ? null : which
			ui.inspect = null
		},
		// a node clicked in the tree: a part bought (and fitted), fitted if it's yours and isn't, or a level
		// up; a rocket bought and put on the pad, or put on the pad if it's yours. The tree only offers
		// what can be taken
		take(id: string) {
			const o = offer(id)
			if (o.kind === 'owned') return fly(id)
			if ((o.kind === 'upgrade' || o.kind === 'max') && !o.on) {
				state.fitted = wearing(id, true)
				return
			}
			if ((o.kind !== 'buy' && o.kind !== 'upgrade') || !o.afford) throw new Error(`Hangar: "${id}" can't be taken (${o.kind})`)
			state.coins -= o.cost
			if (o.kind === 'upgrade') {
				state.owned[id] = o.level + 1
				return
			}
			if (!isRocket(id)) {
				state.owned[id] = 0
				if (choice(part(id)).whose !== 'always') state.fitted = wearing(id, true)
				return
			}
			for (const p of brought(id)) if (!(p in state.owned)) state.owned[p] = 0
			state.rockets.push(id)
			fly(id)
		},
		// a node right-clicked: a part of yours fitted is taken off, one that isn't put on. What's always
		// there (the pad, what's round it) can't be either
		swap(id: string) {
			const o = offer(id)
			if ((o.kind !== 'upgrade' && o.kind !== 'max') || choice(part(id)).whose === 'always') throw new Error(`Hangar: "${id}" can't be fitted or taken off (${o.kind})`)
			state.fitted = wearing(id, !o.on)
		},
		// whether a node can be right-clicked to fit or take off
		swappable(id: string) {
			const o = offer(id)
			return !isRocket(id) && (o.kind === 'upgrade' || o.kind === 'max') && choice(part(id)).whose !== 'always'
		},
		// the hangar's state forgotten, for a launch
		clear() {
			ui.open = null
			ui.inspect = null
			ui.pointing = null
		},
	}
}

// the pieces of a ship a part is fitted as
function sockets(ship: Ship, id: string): string[] {
	const at = [
		...ship.stages.flatMap((s, i) => [s.tank === id ? `s${i}.tank` : null, s.engine === id ? `s${i}.engine` : null]),
		ship.nose === id ? 'nose' : null,
		ship.fins === id ? 'fins' : null,
		ship.boosters === id ? 'boosters' : null,
	]
	return at.filter((s): s is string => s !== null)
}

export type Hangar = ReturnType<typeof Hangar>
