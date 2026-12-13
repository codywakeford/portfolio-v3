<script setup lang="ts">
import { computed } from 'vue'
import type { Game } from '../../game'
import { PARTS, type Part, type Slot } from '../../game/parts'
import { fitted } from '../../game/ship'
import { icon } from './icon'
import { KINDS } from './kinds'
import type { Hold } from './hold'

// The parts drawer, always open on the right: everything researched, by kind, to pick up and put on
// the ship. A kind ends with the next part to research, dim, which opens its tree in the sky.
// Narrowed by a kind, or by a search; its height never changes with either, so the search box
// doesn't move while it's typed in.
const props = defineProps<{ game: Game, hold: Hold }>()
const hangar = props.game.hangar
const ui = hangar.ui

const on = computed(() => fitted(props.game.state.ship))
const sections = computed(() => {
	const owned = props.game.state.owned
	const words = ui.search.trim().toLowerCase()
	return KINDS.filter(k => ui.kind === null || ui.kind === k.slot).map(k => ({
		...k,
		parts: PARTS.filter(p => p.slot === k.slot && p.id in owned && (!words || p.name.toLowerCase().includes(words))),
		// the first part of the kind not yet researched whose parent is
		next: words ? null : PARTS.find(p => p.slot === k.slot && !(p.id in owned) && (!p.parent || p.parent in owned)) ?? null,
	})).filter(s => s.parts.length || s.next)
})
const fresh = (slot: Slot) => PARTS.some(p => p.slot === slot && ui.fresh.includes(p.id))
const choose = (slot: Slot | null) => { ui.kind = ui.kind === slot ? null : slot }
// a click picks the part up, or puts it back if it's the one held
const press = (e: PointerEvent, p: Part) => props.hold.press(e, p.id, null, () => {
	const was = ui.held?.id
	hangar.cancel()
	if (was !== p.id) hangar.pick(p.id, null)
})
</script>

<template>
	<section class="drawer glass" @click.stop>
		<div class="top">
			<p class="label">Parts</p>
			<input v-model="ui.search" type="search" placeholder="Search" aria-label="Search parts" spellcheck="false">
		</div>
		<div class="kinds">
			<button type="button" :class="{ on: ui.kind === null }" @click="choose(null)">All</button>
			<button v-for="k in KINDS" :key="k.slot" type="button" :class="{ on: ui.kind === k.slot }" @click="choose(k.slot)">
				{{ k.name }}<i v-if="fresh(k.slot)" class="dot" />
			</button>
		</div>

		<div class="list">
			<template v-for="s in sections" :key="s.slot">
				<p v-if="ui.kind === null" class="kind">{{ s.name }}</p>
				<div class="grid">
					<button
						v-for="p in s.parts" :key="p.id" type="button" class="card"
						:class="{ used: on.has(p.id), held: ui.held?.id === p.id, fresh: ui.fresh.includes(p.id) }"
						:aria-label="`${p.name}: pick up`"
						@pointerdown="press($event, p)" @pointerenter="ui.inspect = { id: p.id, tree: false }" @pointerleave="ui.inspect = null"
					>
						<img :src="icon(p.id)" alt="">
						<span>{{ p.name }}</span>
					</button>
					<button
						v-if="s.next" type="button" class="card next" :class="{ open: ui.open === s.slot }"
						:aria-label="`Research ${s.next.name}`" @click="hangar.show(s.slot)"
					>
						<img :src="icon(s.next.id)" alt="">
						<span>Research</span>
					</button>
				</div>
			</template>
			<p v-if="!sections.length" class="none">No part called that yet.</p>
		</div>
	</section>
</template>

<style scoped>
.drawer { width: 300px; padding: 12px; border-radius: var(--radius); }
.top { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
.label { margin: 0; font: 10.5px var(--mono); letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-mute); }
input {
	width: 150px;
	min-width: 0;
	padding: 4px 8px;
	font: 11.5px var(--mono);
	color: var(--ink);
	background: rgba(8, 11, 18, 0.7);
	border: 1px solid var(--rule);
	border-radius: var(--radius);
	outline: none;
}
input:focus { border-color: var(--accent); }
.kinds { display: flex; flex-wrap: wrap; gap: 2px 4px; margin-bottom: 8px; }
.kinds button {
	padding: 3px 6px;
	font: 10.5px var(--mono);
	color: var(--ink-soft);
	background: none;
	border: 1px solid transparent;
	border-radius: var(--radius);
	cursor: pointer;
	white-space: nowrap;
}
.kinds button:hover { color: var(--ink); }
.kinds button.on { color: var(--ink); border-color: var(--rule-strong); }
.dot { display: inline-block; width: 5px; height: 5px; margin-left: 5px; vertical-align: 2px; background: var(--accent); border-radius: 50%; }
.list { height: 300px; overflow-y: auto; overflow-x: hidden; scrollbar-width: thin; }
.kind { margin: 8px 0 5px; font: 9.5px var(--mono); letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-mute); }
.kind:first-child { margin-top: 0; }
.grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px; }
.card {
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 2px;
	min-width: 0;
	padding: 4px 2px 3px;
	background: rgba(8, 11, 18, 0.7);
	border: 1px solid var(--rule);
	border-radius: var(--radius);
	color: var(--ink);
	cursor: grab;
	touch-action: none;
}
.card:hover { border-color: var(--accent); }
.card img { width: 36px; height: 36px; image-rendering: pixelated; pointer-events: none; }
.card span { width: 100%; font-size: 9px; line-height: 1.2; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.card.used { border-color: rgba(106, 169, 255, 0.45); }
.card.held { opacity: 0.4; }
.card.fresh::after { content: ''; position: absolute; top: 3px; right: 3px; width: 5px; height: 5px; background: var(--accent); border-radius: 50%; }
.card.next { cursor: pointer; border-style: dashed; }
.card.next.open { border-color: var(--accent); }
.card.next img { filter: brightness(0); opacity: 0.5; }
.card.next span { color: var(--accent); font: 9px var(--mono); }
.none { margin: 0; font-size: 12px; color: var(--ink-mute); }
</style>
