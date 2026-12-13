// The hangar at the pad: research (a kind's tree open in the sky, what's unlocked, what it costs) and
// building (the drawer's parts, a part held, the socket it's over, and the ship as it would be if it
// were let go there). Holding works the same whether the part was dragged or clicked.
import { computed, reactive } from 'vue'
import { LEVELS, part, upgradeCost, type Slot } from './parts'
import { accepts, build, holds, natural, place, refusal, remove, removable, sockets, takes, type Ship } from './ship'
import { figures, type Owned } from './figures'
import { predict } from './predict'
import { height, remaining } from '../world/art'
import { PPM } from '../world/camera'
import type { Mark } from '../world/play'

// what clicking a part in a tree would do
export type Offer =
	| { kind: 'locked', needs: string }
	| { kind: 'buy', cost: number, afford: boolean }
	| { kind: 'upgrade', cost: number, afford: boolean }
	| { kind: 'max' }

// the tallest a rocket is drawn on the pad, in pixels: past it the whole world is drawn smaller
const FIT = 330

export function Hangar(opts: { state: { coins: number, owned: Owned, ship: Ship } }) {
	const state = opts.state
	const ui = reactive({
		open: null as Slot | null,                         // the kind whose research tree is in the sky
		kind: null as Slot | null,                         // the drawer's kind; null: all of them
		search: '',                                        // the drawer's search
		hover: null as string | null,                      // a socket under the pointer
		inspect: null as { id: string, tree: boolean } | null,  // a part under the pointer: in a tree, or the drawer
		held: null as { id: string, from: string | null } | null,  // a part picked up: from the drawer, or a socket
		over: null as string | null,                       // the socket the held part would go in
		fresh: [] as string[],                             // researched, and not yet seen in the drawer
	})

	// the ship if the held part were let go where it is: in the socket it's over (swapping with what's
	// there if that fits where it came from), or, lifted off the ship and over nothing, gone
	const letGo = (ship: Ship, held: { id: string, from: string | null }, over: string | null): Ship => {
		if (over === null) return held.from && removable(held.from) ? remove(ship, held.from) : ship
		if (over === held.from) return ship
		const old = holds(ship, over)
		const next = place(ship, over, held.id)
		if (!held.from) return next
		if (old && accepts(held.from, old)) return place(next, held.from, old)
		return removable(held.from) ? remove(next, held.from) : ship
	}

	const assess = (ship: Ship, owned: Owned) => {
		const f = figures(ship, owned)
		const art = build(ship)
		const lengths = art.stages.map((_, i) => height(remaining(art, i, false)))
		return { ship: ship, build: art, figures: f, prediction: predict(f, lengths), refusal: refusal(ship, f.twr) }
	}

	const now = computed(() => assess(state.ship, state.owned))
	// what's being looked at instead: the ship with the held part let go, or a part under the pointer
	// in its natural socket (upgraded, if it's a tree's and owned)
	const preview = computed(() => {
		if (ui.held) {
			const ship = letGo(state.ship, ui.held, ui.over)
			return ship === state.ship ? null : assess(ship, state.owned)
		}
		if (!ui.inspect) return null
		const id = ui.inspect.id
		const level = state.owned[id]
		if (ui.inspect.tree && level !== undefined) {
			const o = offer(id)
			return o.kind === 'upgrade' ? assess(state.ship, { ...state.owned, [id]: level + 1 }) : null
		}
		const owned = level === undefined ? { ...state.owned, [id]: 0 } : state.owned
		const socket = natural(state.ship, owned, id)
		return socket ? assess(place(state.ship, socket, id), owned) : null
	})

	function offer(id: string): Offer {
		const p = part(id)
		const level = state.owned[id]
		if (level === undefined) {
			if (p.parent && state.owned[p.parent] === undefined) return { kind: 'locked', needs: part(p.parent).name }
			return { kind: 'buy', cost: p.cost, afford: state.coins >= p.cost }
		}
		if (!p.step || level >= LEVELS) return { kind: 'max' }
		const cost = upgradeCost(p, level)
		return { kind: 'upgrade', cost: cost, afford: state.coins >= cost }
	}

	return {
		ui: ui,
		now: now,
		preview: preview,
		offer: offer,
		sockets: computed(() => sockets(state.ship, state.owned)),
		// pixels a metre on the pad: a tall rocket is drawn smaller, in half-pixel steps so sprites are
		// baked at only a few scales. From the ship as it stands, so a preview never zooms under the pointer
		ppm: computed(() => Math.min(PPM, Math.floor(FIT / Math.max(1, height(now.value.build)) * 2) / 2)),
		// does the held part go in this socket
		accepting: (socket: string) => ui.held !== null && socket !== ui.held.from && accepts(socket, ui.held.id),
		// how the world traces a piece: the one held over or hovered; the open tree's kind
		mark(socket: string): Mark {
			const over = ui.over === socket || (ui.over === 'stage' && socket.startsWith(`s${state.ship.stages.length}.`))
			if (over || ui.hover === socket) return 'hover'
			if (ui.open && socket !== 'stage' && takes(socket).includes(ui.open)) return 'open'
			return null
		},
		// a part's research tree in the sky, or closed if it's already open
		show(slot: Slot) {
			ui.open = ui.open === slot ? null : slot
			ui.inspect = null
		},
		pick(id: string, from: string | null) {
			if (!(id in state.owned)) throw new Error(`Hangar: picking up "${id}", which isn't researched`)
			ui.held = { id: id, from: from }
			ui.over = null
			ui.fresh = ui.fresh.filter(f => f !== id)
		},
		// let the held part go where it is
		drop() {
			if (!ui.held) return
			state.ship = letGo(state.ship, ui.held, ui.over)
			ui.held = null
			ui.over = null
		},
		cancel() {
			ui.held = null
			ui.over = null
		},
		// research a part, or upgrade it; the UI only offers what can be taken
		take(id: string) {
			const o = offer(id)
			if ((o.kind !== 'buy' && o.kind !== 'upgrade') || !o.afford) throw new Error(`Hangar: ${id} can't be taken (${o.kind})`)
			state.coins -= o.cost
			state.owned[id] = o.kind === 'buy' ? 0 : (state.owned[id] ?? 0) + 1
			if (o.kind === 'buy' && part(id).slot !== 'rig') ui.fresh.push(id)
		},
		// the hangar's state forgotten, for a launch
		clear() {
			ui.open = null
			ui.hover = null
			ui.inspect = null
			ui.held = null
			ui.over = null
		},
	}
}

export type Hangar = ReturnType<typeof Hangar>
