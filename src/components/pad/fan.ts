// Where each node of a tree sits: fanned out over its hub (the rocket on the pad, or the pad), each
// branch in its own slice of the fan, as wide as the tips and side nodes it ends in. Direction is what
// kind of upgrade; distance from the hub is how far along it is, but not on fixed rings: every node
// starts as close as its depth allows, and where nodes would overlap the outer one is pushed further
// out and both lean apart within their slices, until each has its room. So a crowded ring staggers, a
// quiet branch stays close, and the whole tree sits as near the rocket as it fits. A side node takes
// its own slot beside the node it hangs off; a rocket at a tip stands a little further out.
export type Node = { id: string, parent: string | null, side: boolean, rocket: boolean }
export type Spot = Node & { x: number, y: number, angle: number, r: number }
export type Half = { w: number, h: number }

const FIRST = 64      // px past the hub's clear circle the first nodes start
const STEP = 92       // px further out each depth starts, at the least
const GAP = 8         // px kept between two nodes' boxes
const RIM = 14        // px further out a rocket stands than a part would
const ROUNDS = 80     // passes of pushing apart, at most
const SWAY = 0.35     // of its slot a node may lean sideways to find room
const FIT = 0.6       // of a node's width two closest neighbours on a ring are apart before the push

// root: the hub's node (not placed: it's on the pad); at: the hub's middle; hub: px around it kept
// clear; low: radians the fan stops short of the horizon on either side; half: a node's box from its
// middle, words included
export function fan(nodes: Node[], root: string, at: { x: number, y: number }, hub: number, low: number, half: (n: Node) => Half): Spot[] {
	const path = (id: string) => nodes.filter(n => n.parent === id && !n.side)
	const sides = (id: string) => nodes.filter(n => n.parent === id && n.side)
	const weights = new Map<string, number>()
	// the slots a node and what grows over it take across the fan
	const weight = (n: Node): number => {
		const known = weights.get(n.id)
		if (known !== undefined) return known
		const w = Math.max(1, path(n.id).reduce((s, c) => s + weight(c), 0)) + sides(n.id).length
		weights.set(n.id, w)
		return w
	}
	const top = path(root)
	const total = top.reduce((s, n) => s + weight(n), 0)
	const unit = (Math.PI - 2 * low) / total

	// each node's slot across the fan, its depth, and where it's got to
	type Place = { n: Node, slot: number, depth: number, angle: number, r: number, parent: Place | null }
	const places: Place[] = []
	const place = (n: Node, from: number, depth: number, parent: Place | null) => {
		const core = weight(n) - sides(n.id).length
		const me: Place = { n: n, slot: from + core / 2, depth: depth, angle: 0, r: 0, parent: parent }
		places.push(me)
		sides(n.id).forEach((s, i) => places.push({ n: s, slot: from + core + i + 0.5, depth: depth, angle: 0, r: 0, parent: me }))
		let next = from + (core - path(n.id).reduce((s, c) => s + weight(c), 0)) / 2
		for (const c of path(n.id)) {
			place(c, next, depth + 1, me)
			next += weight(c)
		}
	}
	let from = 0
	for (const n of top) {
		place(n, from, 1, null)
		from += weight(n)
	}
	const home = (p: Place) => Math.PI - low - p.slot * unit
	// each depth's ring as near as its own nodes fit, staggered: its radius times the angle between its
	// two closest neighbours is about a node's width (the push below staggers the rest), and never
	// nearer than a step past the ring under it. Every other first node starts half a step further out
	const rings: number[] = [hub + FIRST - STEP]
	for (let depth = 1; places.some(p => p.depth === depth); depth++) {
		const on = places.filter(p => p.depth === depth).map(p => p.slot).sort((a, b) => a - b)
		const gap = Math.min(...on.slice(1).map((s, i) => s - on[i])) * unit
		const width = 2 * half({ id: '', parent: null, side: false, rocket: false }).w + GAP
		rings.push(Math.max(rings[depth - 1] + STEP, Number.isFinite(gap) ? width * FIT / gap : 0))
	}
	const firsts = places.filter(p => p.depth === 1 && !p.n.side)
	const stagger = new Map(firsts.map((p, i) => [p, i % 2 ? STEP * 0.5 : 0]))
	// a side node on the ring of what it hangs off; up a branch, at least a step further out each node
	const base = (p: Place): number => {
		if (p.n.side && p.parent) return base(p.parent)
		if (p.parent) return Math.max(base(p.parent) + STEP, rings[p.depth])
		return rings[1] + (stagger.get(p) ?? 0)
	}
	for (const p of places) {
		p.angle = home(p)
		p.r = base(p) + (p.n.rocket ? RIM : 0)
	}

	const spot = (p: Place) => ({ x: Math.cos(p.angle) * p.r, y: -Math.sin(p.angle) * p.r })
	for (let round = 0; round < ROUNDS; round++) {
		let moved = false
		for (let i = 0; i < places.length; i++) {
			for (let j = i + 1; j < places.length; j++) {
				if (push(places[i], places[j])) moved = true
			}
		}
		for (const p of places) {
			p.angle = Math.max(home(p) - unit * SWAY, Math.min(home(p) + unit * SWAY, p.angle))
			// never nearer the hub than what it grows from
			if (p.parent && !p.n.side) p.r = Math.max(p.r, p.parent.r + STEP * 0.8 + (p.n.rocket ? RIM : 0))
			if (p.parent && p.n.side) p.r = Math.max(p.r, p.parent.r - STEP * 0.3)
		}
		if (!moved) break
	}
	return places.map(p => ({ ...p.n, x: at.x + Math.cos(p.angle) * p.r, y: at.y - Math.sin(p.angle) * p.r, angle: p.angle, r: p.r }))

	// two nodes whose boxes overlap: the outer goes out along its own direction, by about what frees it
	// on either axis, and both lean apart a little; whether they did
	function push(a: Place, b: Place): boolean {
		const pa = spot(a)
		const pb = spot(b)
		const ox = half(a.n).w + half(b.n).w + GAP - Math.abs(pa.x - pb.x)
		const oy = half(a.n).h + half(b.n).h + GAP - Math.abs(pa.y - pb.y)
		if (ox <= 0 || oy <= 0) return false
		const [inner, outer] = a.r <= b.r ? [a, b] : [b, a]
		const dx = Math.abs(Math.cos(outer.angle))
		const dy = Math.abs(Math.sin(outer.angle))
		const free = Math.min(dx > 0.05 ? ox / dx : Infinity, dy > 0.05 ? oy / dy : Infinity)
		outer.r += Math.min(free, 24) * 0.5
		const side = Math.sign(outer.angle - inner.angle) || 1
		outer.angle += side * unit * 0.04
		inner.angle -= side * unit * 0.04
		return true
	}
}
