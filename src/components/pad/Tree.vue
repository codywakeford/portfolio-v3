<script setup lang="ts">
import { computed } from 'vue'
import type { Game, Offer } from '../../game'
import { LEVELS, tree, type Part } from '../../game/parts'
import { icon } from './icon'
import { format } from './format'

// A slot's tree, grown up into the open sky beside the rocket: roots lowest, joined to the rocket's
// nose, each part's successors above it. Hover a part to see what it changes; click to take it.
const props = defineProps<{ game: Game, top: number, x: number, from: { x: number, y: number } }>()

const COLUMN = 112
const ROW = 108

type Placed = { part: Part, x: number, y: number, parent: Placed | null }

const placed = computed<Placed[]>(() => {
	const slot = props.game.ui.open
	if (!slot) return []
	const parts = tree(slot)
	const children = (id: string | null) => parts.filter(p => p.parent === id)
	const width = (p: Part): number => Math.max(1, children(p.id).reduce((w, c) => w + width(c), 0))
	const roots = children(null)
	const total = roots.reduce((w, r) => w + width(r), 0)
	const deepest = (p: Part): number => 1 + Math.max(0, ...children(p.id).map(deepest))
	const rows = Math.max(...roots.map(deepest))
	// rows shrink to fit the sky above the rocket
	const row = Math.min(ROW, (props.top - 70) / rows)
	const out: Placed[] = []
	// each part centred over the columns its successors take
	const place = (p: Part, from: number, depth: number, parent: Placed | null) => {
		const here: Placed = { part: p, x: props.x + (from + width(p) / 2 - total / 2) * COLUMN, y: props.top - 56 - depth * row, parent: parent }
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

const label = (o: Offer) => ({
	locked: 'Locked',
	buy: o.kind === 'buy' ? `${format.coins(o.cost)} coins` : '',
	fit: 'Fit',
	upgrade: o.kind === 'upgrade' ? `Upgrade · ${format.coins(o.cost)}` : '',
	max: 'Fully upgraded',
}[o.kind])

const usable = (o: Offer) => o.kind === 'fit' || ((o.kind === 'buy' || o.kind === 'upgrade') && o.afford)

function take(p: Part) {
	if (!usable(props.game.offer(p.id))) return
	props.game.take(p.id)
}
</script>

<template>
	<div v-if="game.ui.open" class="tree">
		<svg class="lines" aria-hidden="true">
			<line
				v-for="n in placed" :key="n.part.id"
				:x1="n.x" :y1="n.y + 30" :x2="n.parent ? n.parent.x : from.x" :y2="n.parent ? n.parent.y - 40 : from.y"
				:class="{ dim: game.offer(n.part.id).kind === 'locked' }"
			/>
		</svg>
		<button
			v-for="n in placed" :key="n.part.id" type="button" class="node"
			:class="[game.offer(n.part.id).kind, { fitted: game.fitted(n.part.id), poor: !usable(game.offer(n.part.id)) }]"
			:style="{ left: `${n.x}px`, top: `${n.y}px` }"
			@mouseenter="game.ui.preview = n.part.id" @mouseleave="game.ui.preview = null" @click.stop="take(n.part)"
		>
			<span class="frame"><img :src="icon(n.part.id)" alt=""></span>
			<span class="pips"><i v-for="l in LEVELS" :key="l" :class="{ on: (game.state.owned[n.part.id] ?? -1) >= l }" /></span>
			<span class="name">{{ n.part.name }}</span>
			<span class="offer">{{ label(game.offer(n.part.id)) }}</span>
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
.fitted .frame { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent) inset; }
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
