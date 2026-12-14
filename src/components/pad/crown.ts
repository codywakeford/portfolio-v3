// Where each node of the research tree sits in the sky over the pad: the root rocket at the foot,
// over the pad rocket's nose, and the tree growing up from it. A node's branches stand side by side
// over it, each as wide as what grows over it, with the node in the middle of them. A side node sits
// level with the node it hangs off, to its right, in room kept for it. Rockets are drawn bigger than
// parts, so they take more room each way.
export type Node = { id: string, parent: string | null, side: boolean, rocket: boolean }
export type Spot = Node & { x: number, y: number }

export const WIDE = { part: 62, rocket: 90 }   // px across a node takes, a gap included
export const TALL = { part: 76, rocket: 122 }  // px up and down a node takes: its frame, its pips and its word
const GAP = 16                          // px between a node and the one over it

const kind = (n: Node) => n.rocket ? 'rocket' : 'part'

// at: where the root sits
export function crown(nodes: Node[], at: { x: number, y: number }): Spot[] {
	const path = (id: string) => nodes.filter(n => n.parent === id && !n.side)
	const sides = (id: string) => nodes.filter(n => n.parent === id && n.side)
	const spans = new Map<string, number>()
	// px across a node and what grows over it, its side nodes' room included
	const span = (n: Node): number => {
		const known = spans.get(n.id)
		if (known !== undefined) return known
		const width = Math.max(WIDE[kind(n)], path(n.id).reduce((s, c) => s + span(c), 0)) + sides(n.id).length * WIDE.part
		spans.set(n.id, width)
		return width
	}

	const spots: Spot[] = []
	const place = (n: Node, left: number, y: number) => {
		const room = sides(n.id).length * WIDE.part
		const core = span(n) - room
		const x = left + core / 2
		spots.push({ ...n, x: x, y: y })
		sides(n.id).forEach((s, i) => spots.push({ ...s, x: x + (WIDE[kind(n)] + WIDE.part) / 2 + i * WIDE.part, y: y }))
		const kids = path(n.id)
		let from = left + (core - kids.reduce((s, c) => s + span(c), 0)) / 2
		for (const c of kids) {
			place(c, from, y - TALL[kind(n)] / 2 - GAP - TALL[kind(c)] / 2)
			from += span(c)
		}
	}
	const root = nodes.find(n => n.parent === null)
	if (!root) throw new Error('crown: the tree has no root')
	place(root, at.x - (span(root) - sides(root.id).length * WIDE.part) / 2, at.y)
	return spots
}
