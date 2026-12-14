// Where each node of one rocket's research sits: in a fan of rings over the rocket on the pad, the
// rocket its hub. Each branch has its own slice of the fan, as wide as the tips and side nodes it ends
// in, and the further up a branch, the further out its ring: direction is what kind of upgrade, distance
// is how far along it is. A side node takes its own slot beside the node it hangs off, on the same
// ring. The rockets found at the tips stand a little further out, on the rim.
export type Node = { id: string, parent: string | null, side: boolean, rocket: boolean }
export type Spot = Node & { x: number, y: number, angle: number, r: number }

export const RING = 112   // px between rings
const SLOT = 88           // px of arc a node needs on its ring: itself, its words and a gap
const NEAR = 250          // px from the hub the first ring is at the least, so a short tree still opens out
const RIM = 22            // px further out a rocket stands than its ring

// root: the rocket whose research it is (not placed: it's the rocket on the pad); at: the hub's
// middle; hub: px around it kept clear for the rocket; low: radians the fan stops short of the horizon
// on either side
export function fan(nodes: Node[], root: string, at: { x: number, y: number }, hub: number, low: number): Spot[] {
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
	const sweep = Math.PI - 2 * low
	const unit = sweep / total
	// each node's slot across the fan and its depth, before any radius: angles don't depend on it
	const slots: { n: Node, slot: number, depth: number }[] = []
	// from: the slot a node's share of the fan starts at, counted from the left
	const place = (n: Node, from: number, depth: number) => {
		const core = weight(n) - sides(n.id).length
		slots.push({ n: n, slot: from + core / 2, depth: depth })
		sides(n.id).forEach((s, i) => slots.push({ n: s, slot: from + core + i + 0.5, depth: depth }))
		let next = from + (core - path(n.id).reduce((s, c) => s + weight(c), 0)) / 2
		for (const c of path(n.id)) {
			place(c, next, depth + 1)
			next += weight(c)
		}
	}
	let from = 0
	for (const n of top) {
		place(n, from, 1)
		from += weight(n)
	}
	// the first ring as near the hub as lets every ring give its nodes their room: a ring's radius times
	// the angle between its two closest neighbours is at least a slot
	let first = Math.max(NEAR, hub + RING * 0.75)
	for (let depth = 1; slots.some(s => s.depth === depth); depth++) {
		const on = slots.filter(s => s.depth === depth).map(s => s.slot).sort((a, b) => a - b)
		const gap = Math.min(...on.slice(1).map((s, i) => s - on[i]))
		if (Number.isFinite(gap)) first = Math.max(first, SLOT / (gap * unit) - (depth - 1) * RING)
	}

	return slots.map(({ n, slot, depth }) => {
		const angle = Math.PI - low - slot * unit
		const r = first + (depth - 1) * RING + (n.rocket ? RIM : 0)
		return { ...n, x: at.x + Math.cos(angle) * r, y: at.y - Math.sin(angle) * r, angle: angle, r: r }
	})
}
