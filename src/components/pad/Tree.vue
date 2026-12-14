<script setup lang="ts">
import { computed, watch } from 'vue'
import type { Game } from '../../game'
import type { Offer } from '../../game/hangar'
import { LEVELS, part } from '../../game/parts'
import { LINEAGES, isRocket, lineage, rocket } from '../../game/rockets'
import { TREE, home, rivals } from '../../game/tree'
import { icon, rocketIcon } from './icon'
import { format } from './format'
import { TALL, WIDE, crown } from './crown'

// The research tree in the sky over the pad and its tower: the junk rocket at its foot, over the
// nose, and its research growing up from it, branch by branch, each part with its levels as pips. Deep
// down a branch the next rocket is found, its own research over it, in its lineage's colour and named
// over its top; a diamond under a rocket marks a choice. Hover a node for what it is and what it would
// change (the stats panel); click to buy it, a level up, or to fly a rocket that's yours.
// x, y: where the root sits, over the rocket's nose and clear of the tower; roof: the top of the
// screen, as the pad stands at the foot of the page; left, right: the room it has across, clear of
// the panels
const props = defineProps<{ game: Game, x: number, y: number, roof: number, left: number, right: number }>()
// short: px of the tree, at its smallest, above the top of the screen
const emit = defineEmits<{ short: [px: number] }>()

const DIM: Offer['kind'][] = ['closed', 'locked', 'planned']
const PAST = 56   // px over a lineage's top node its name sits
const ROOF = 24   // px kept clear over the tree's highest name
const LEAST = 0.75  // the smallest the tree is drawn
const UNDER = 8   // px under a node its branches part

const hangar = props.game.hangar
const spots = computed(() => crown(TREE.map(n => ({ id: n.id, parent: n.parent, side: n.side, rocket: isRocket(n.id) })), { x: props.x, y: props.y }))
const at = (id: string | null) => {
	const found = spots.value.find(s => s.id === id)
	if (!found) throw new Error(`Tree: no spot for "${String(id)}"`)
	return found
}
const lineageOf = (id: string) => isRocket(id) ? rocket(id).lineage : home(id)?.lineage ?? 'trunk'
const color = (id: string) => lineage(lineageOf(id)).color

// the whole tree, scaled down about its root when the sky over the tower is too short or too narrow
// for it, but never past LEAST; what's still too tall is the pad's to scroll into view. It moves
// across off the rocket only as far as it must to clear the panels, and the window's edge after that
const tall = computed(() => props.y - Math.min(...spots.value.map(s => s.y)) + PAST + ROOF)
const across = computed(() => {
	const half = (s: { rocket: boolean }) => WIDE[s.rocket ? 'rocket' : 'part'] / 2
	return { min: Math.min(...spots.value.map(s => s.x - half(s))), max: Math.max(...spots.value.map(s => s.x + half(s))) }
})
const fit = computed(() => Math.max(LEAST, Math.min(1, (props.y - props.roof) / tall.value, (props.right - props.left) / (across.value.max - across.value.min))))
const shift = computed(() => {
	const scaled = (x: number) => props.x + (x - props.x) * fit.value
	const need = props.left - scaled(across.value.min)   // over 0: it must move right by that
	const room = props.right - scaled(across.value.max)  // under 0: it must move left by that
	return need > 0 ? need : Math.max(Math.min(0, room), need)
})
watch(() => Math.max(0, tall.value * fit.value - (props.y - props.roof)), px => emit('short', px), { immediate: true })

// each line, from a node up to one over it: a branch climbs from under its node, runs along and rises
// into it; a side node is joined straight across
const links = computed(() => spots.value.flatMap(s => {
	if (!s.parent) return []
	const from = at(s.parent)
	const bend = s.y + TALL[s.rocket ? 'rocket' : 'part'] / 2 + UNDER
	const points = s.side ? [from, s] : [from, { x: from.x, y: bend }, { x: s.x, y: bend }, s]
	return [{ id: s.id, side: s.side, points: points.map(p => `${p.x},${p.y}`).join(' ') }]
}))
// a rocket that's one of a choice: a diamond on the line under it
const choices = computed(() => spots.value
	.filter(s => s.rocket && rivals(s.id).length > 0)
	.map(s => ({ id: s.id, x: s.x, y: s.y + TALL.rocket / 2 + UNDER })))

// each lineage's name over the top of its part of the tree, dimmed when it's closed
const arms = computed(() => LINEAGES.filter(l => l.id !== 'trunk').map(l => {
	const mine = spots.value.filter(s => lineageOf(s.id) === l.id)
	const high = Math.min(...mine.map(s => s.y))
	const top = mine.filter(s => s.y === high)
	return {
		id: l.id, name: l.name, color: l.color,
		x: top.reduce((sum, s) => sum + s.x, 0) / top.length, y: high - PAST,
		closed: mine.every(s => hangar.offer(s.id).kind === 'closed'),
	}
}))

const SAY: Record<Offer['kind'], (o: Offer) => string> = {
	flying: () => 'Flying',
	owned: () => 'Yours',
	upgrade: o => o.kind === 'upgrade' ? format.coins(o.cost) : '',
	max: () => 'Max',
	buy: o => o.kind === 'buy' ? format.coins(o.cost) : '',
	locked: () => 'Locked',
	closed: () => 'Closed',
	planned: () => 'Coming',
}
const say = (o: Offer) => SAY[o.kind](o)
const usable = (o: Offer) => o.kind === 'owned' || ((o.kind === 'buy' || o.kind === 'upgrade') && o.afford)
const priced = (o: Offer) => o.kind === 'buy' || o.kind === 'upgrade'
const level = (id: string) => props.game.state.owned[id] ?? -1

function click(id: string) {
	if (usable(hangar.offer(id))) hangar.take(id)
}
const enter = (id: string) => {
	hangar.ui.inspect = { kind: isRocket(id) ? 'rocket' : 'part', id: id }
}
</script>

<template>
	<div class="tree" :style="{ transform: `translateX(${shift}px) scale(${fit})`, transformOrigin: `${x}px ${y}px` }">
		<svg class="lines" aria-hidden="true">
			<polyline
				v-for="l in links" :key="l.id"
				:points="l.points" fill="none"
				:stroke="color(l.id)" :class="[hangar.offer(l.id).kind, { side: l.side }]"
			/>
			<rect
				v-for="c in choices" :key="c.id" class="choice" width="10" height="10"
				:x="c.x - 5" :y="c.y - 5" :transform="`rotate(45 ${c.x} ${c.y})`"
			/>
		</svg>
		<p v-for="a in arms" :key="a.id" class="arm" :class="{ closed: a.closed }" :style="{ left: `${a.x}px`, top: `${a.y}px`, color: a.color }">{{ a.name }}</p>
		<button
			v-for="s in spots" :key="s.id" type="button" class="node"
			:class="[hangar.offer(s.id).kind, s.rocket ? 'rocket' : 'part', { usable: usable(hangar.offer(s.id)), dim: DIM.includes(hangar.offer(s.id).kind) }]"
			:style="{ left: `${s.x}px`, top: `${s.y}px`, '--line': color(s.id) }"
			@mouseenter="enter(s.id)" @mouseleave="hangar.ui.inspect = null" @click.stop="click(s.id)"
		>
			<span class="frame"><img :src="s.rocket ? rocketIcon(s.id) : icon(s.id)" alt=""></span>
			<span v-if="!s.rocket && part(s.id).step" class="pips"><i v-for="l in LEVELS" :key="l" :class="{ on: level(s.id) >= l }" /></span>
			<i class="say" :class="{ price: priced(hangar.offer(s.id)) }">{{ say(hangar.offer(s.id)) }}</i>
		</button>
	</div>
</template>

<style scoped>
.tree { position: absolute; inset: 0; pointer-events: none; font-family: var(--pixel); }
.lines { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
polyline { stroke-width: 3; opacity: 0.85; }
polyline.locked, polyline.planned { stroke-dasharray: 4 5; opacity: 0.45; }
polyline.closed { stroke: var(--ink-mute); stroke-dasharray: 2 6; opacity: 0.3; }
polyline.side { stroke-width: 2; }
.choice { fill: #0b0f18; stroke: var(--ink); stroke-width: 2; }
.arm { position: absolute; transform: translate(-50%, -50%); margin: 0; font-size: 14px; letter-spacing: 0.12em; text-transform: uppercase; text-shadow: 2px 2px 0 #000; white-space: nowrap; pointer-events: none; }
.arm.closed { opacity: 0.35; }
.node { position: absolute; transform: translate(-50%, -50%); display: grid; justify-items: center; gap: 5px; padding: 0; background: none; border: 0; color: var(--ink); font-family: var(--pixel); pointer-events: auto; cursor: default; }
.node.usable { cursor: pointer; }
.frame {
	display: grid;
	place-items: center;
	background: rgba(8, 11, 18, 0.9);
	border: 2px solid var(--rule-strong);
	border-radius: var(--radius);
	box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.5);
	transition: border-color 0.12s, background 0.12s;
}
.rocket .frame { width: 62px; height: 94px; }
.rocket .frame img { width: 44px; height: 80px; image-rendering: pixelated; }
.part .frame { width: 46px; height: 46px; }
.part .frame img { width: 36px; height: 36px; image-rendering: pixelated; }
.usable:hover .frame, .owned .frame, .upgrade .frame, .max .frame { border-color: var(--line); }
.usable:hover .frame { background: rgba(20, 30, 50, 0.95); }
.flying .frame, .max .frame { background: color-mix(in srgb, var(--line) 18%, #080b12); }
.flying .frame { box-shadow: 0 0 0 2px var(--line), 3px 3px 0 rgba(0, 0, 0, 0.5); }
.dim .frame { opacity: 0.6; }
.dim img { filter: brightness(0) invert(0.4); }
.pips { display: flex; gap: 2px; }
.pips i { width: 10px; height: 4px; background: rgba(255, 255, 255, 0.14); }
.pips i.on { background: var(--line); }
.say { font-style: normal; font-size: 11px; color: var(--ink-soft); white-space: nowrap; text-shadow: 2px 2px 0 #000; padding: 0 4px; background: #05080e; }
.part .say { font-size: 9px; }
.say.price { color: var(--coin); }
.node:not(.usable) .say.price { color: color-mix(in srgb, var(--coin) 45%, #555); }
.flying .say, .owned .say, .max .say { color: var(--line); }
.dim .say { opacity: 0.6; }
</style>
