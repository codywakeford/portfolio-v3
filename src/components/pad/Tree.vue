<script setup lang="ts">
import { computed } from 'vue'
import type { Game, Offer } from '../../game'
import { LEVELS, tree, type Part } from '../../game/parts'
import { icon } from './icon'
import { format } from './format'

// A kind's research tree, opened by clicking a part of the rocket and grown up into the sky over it:
// roots lowest, joined to the nose, each part's successors above it. Hover a part to see what it
// would change; click to research it or upgrade it. Researched parts wait in the drawer.
// top: the rocket's nose; ground: its foot. A tall rocket leaves no sky above it: the tree grows
// up beside it instead
const props = defineProps<{ game: Game, top: number, ground: number, x: number, from: { x: number, y: number } }>()

const COLUMN = 112
const ROW = 108
const TIGHTEST = 92  // px a row: closer and the names overlap

type Placed = { part: Part, x: number, y: number, parent: Placed | null }

const placed = computed<Placed[]>(() => {
	const slot = props.game.hangar.ui.open
	if (!slot) return []
	const parts = tree(slot)
	const children = (id: string | null) => parts.filter(p => p.parent === id)
	const width = (p: Part): number => Math.max(1, children(p.id).reduce((w, c) => w + width(c), 0))
	const roots = children(null)
	const total = roots.reduce((w, r) => w + width(r), 0)
	const deepest = (p: Part): number => 1 + Math.max(0, ...children(p.id).map(deepest))
	const rows = Math.max(...roots.map(deepest))
	// rows shrink to fit the sky above the rocket
	const above = (props.top - 70) / rows
	const beside = above < TIGHTEST
	const row = beside ? Math.min(ROW, Math.max(TIGHTEST, (props.ground - 110) / rows)) : Math.min(ROW, above)
	const base = beside ? props.ground - 40 : props.top - 56
	const centre = beside ? props.x - (total / 2 + 1) * COLUMN : props.x
	const out: Placed[] = []
	// each part centred over the columns its successors take
	const place = (p: Part, from: number, depth: number, parent: Placed | null) => {
		const here: Placed = { part: p, x: centre + (from + width(p) / 2 - total / 2) * COLUMN, y: base - depth * row, parent: parent }
		out.push(here)
		let at = from
		for (const c of children(p.id)) {
			place(c, at, depth + 1, here)
			at += width(c)
		}
	}
	let at = 0
	for (const r of roots) {
		place(r, at, 0, null)
		at += width(r)
	}
	return out
})

const hangar = props.game.hangar
const label = (o: Offer, p: Part) => ({
	locked: 'Locked',
	buy: o.kind === 'buy' ? `${format.coins(o.cost)} coins` : '',
	upgrade: o.kind === 'upgrade' ? `Upgrade · ${format.coins(o.cost)}` : '',
	max: p.step ? 'Fully upgraded' : 'Researched',
}[o.kind])

const usable = (o: Offer) => (o.kind === 'buy' || o.kind === 'upgrade') && o.afford

function take(p: Part) {
	if (!usable(hangar.offer(p.id))) return
	hangar.take(p.id)
}
</script>

<template>
	<div v-if="placed.length" class="tree">
		<svg class="lines" aria-hidden="true">
			<line
				v-for="n in placed" :key="n.part.id"
				:x1="n.x" :y1="n.y + 30" :x2="n.parent ? n.parent.x : from.x" :y2="n.parent ? n.parent.y - 40 : from.y"
				:class="{ dim: hangar.offer(n.part.id).kind === 'locked' }"
			/>
		</svg>
		<button
			v-for="n in placed" :key="n.part.id" type="button" class="node"
			:class="[hangar.offer(n.part.id).kind, { owned: n.part.id in game.state.owned, poor: !usable(hangar.offer(n.part.id)) }]"
			:style="{ left: `${n.x}px`, top: `${n.y}px` }"
			@mouseenter="hangar.ui.inspect = { id: n.part.id, tree: true }" @mouseleave="hangar.ui.inspect = null" @click.stop="take(n.part)"
		>
			<span class="frame"><img :src="icon(n.part.id)" alt=""></span>
			<span v-if="n.part.step" class="pips"><i v-for="l in LEVELS" :key="l" :class="{ on: (game.state.owned[n.part.id] ?? -1) >= l }" /></span>
			<span class="name">{{ n.part.name }}</span>
			<span class="offer">{{ label(hangar.offer(n.part.id), n.part) }}</span>
		</button>
	</div>
</template>

<style scoped>
.tree { position: absolute; inset: 0; pointer-events: none; }
.lines { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
line { stroke: var(--accent); stroke-width: 2; opacity: 0.7; }
line.dim { stroke: var(--ink-mute); stroke-dasharray: 3 4; opacity: 0.5; }
.node {
	position: absolute;
	transform: translate(-50%, -50%);
	width: 104px;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 3px;
	padding: 0;
	background: none;
	border: 0;
	color: var(--ink);
	pointer-events: auto;
	cursor: pointer;
}
.frame {
	width: 60px;
	height: 60px;
	display: grid;
	place-items: center;
	background: rgba(8, 11, 18, 0.88);
	border: 1px solid var(--rule);
	border-radius: var(--radius);
	transition: border-color 0.12s, background 0.12s;
}
.frame img { width: 52px; height: 52px; image-rendering: pixelated; }
.node:hover .frame { border-color: var(--accent); background: rgba(20, 34, 58, 0.92); }
.owned .frame { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent) inset; }
.locked .frame { opacity: 0.35; }
.locked img { filter: brightness(0); }
.pips { display: flex; gap: 2px; }
.pips i { width: 9px; height: 3px; background: rgba(255, 255, 255, 0.12); }
.pips i.on { background: var(--accent); }
.name { font-size: 11.5px; line-height: 1.2; text-align: center; white-space: nowrap; }
.offer { font: 10.5px var(--mono); color: var(--accent); white-space: nowrap; }
.poor .offer { color: var(--ink-mute); }
.locked .name { color: var(--ink-mute); }
.node.poor { cursor: default; }
</style>
