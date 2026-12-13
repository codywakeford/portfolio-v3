<script setup lang="ts">
import { computed } from 'vue'
import type { Game, Mode } from '../../game'
import { PARTS, type Part, type Slot } from '../../game/parts'
import { fitted } from '../../game/ship'
import { icon } from './icon'
import { KINDS } from './kinds'
import type { Hold } from './hold'

// The right panel's top: Build or Research, the kinds of part, and in Build the parts of the chosen
// kind that are researched, to pick up and put on the ship. The next one to research ends the row,
// dim, and opens its tree. In Research the trees grow in the sky; this only chooses which.
const props = defineProps<{ game: Game, hold: Hold }>()
const hangar = props.game.hangar
const ui = hangar.ui

const kinds = computed(() => KINDS.filter(k => ui.mode === 'research' || !k.research))
const owned = computed(() => PARTS.filter(p => p.slot === ui.kind && p.id in props.game.state.owned))
// the first part of the kind not yet researched whose parent is
const next = computed(() => PARTS.find(p => p.slot === ui.kind && !(p.id in props.game.state.owned) && (!p.parent || p.parent in props.game.state.owned)) ?? null)
const on = computed(() => fitted(props.game.state.ship))
const used = (id: string) => on.value.has(id)
const fresh = (slot: Slot) => PARTS.some(p => p.slot === slot && ui.fresh.includes(p.id))

const mode = (m: Mode) => {
	ui.mode = m
	if (m === 'build' && KINDS.find(k => k.slot === ui.kind)?.research) ui.kind = 'engine'
}
const research = (p: Part) => {
	ui.mode = 'research'
	ui.kind = p.slot
}
const press = (e: PointerEvent, p: Part) => props.hold.press(e, p.id, null, () => hangar.pick(p.id, null))
</script>

<template>
	<section class="drawer glass" @click.stop>
		<div class="tabs" role="tablist">
			<button type="button" role="tab" :aria-selected="ui.mode === 'build'" :class="{ on: ui.mode === 'build' }" @click="mode('build')">
				Build <i v-if="ui.fresh.length" class="dot" />
			</button>
			<button type="button" role="tab" :aria-selected="ui.mode === 'research'" :class="{ on: ui.mode === 'research' }" @click="mode('research')">Research</button>
		</div>

		<div class="kinds">
			<button v-for="k in kinds" :key="k.slot" type="button" :class="{ on: ui.kind === k.slot }" @click="ui.kind = k.slot">
				{{ k.name }}<i v-if="ui.mode === 'build' && fresh(k.slot)" class="dot" />
			</button>
		</div>

		<div v-if="ui.mode === 'build'" class="grid">
			<button
				v-for="p in owned" :key="p.id" type="button" class="card"
				:class="{ used: used(p.id), held: ui.held?.id === p.id, fresh: ui.fresh.includes(p.id) }"
				:aria-label="`${p.name}: pick up`"
				@pointerdown="press($event, p)" @pointerenter="ui.inspect = p.id" @pointerleave="ui.inspect = null"
			>
				<img :src="icon(p.id)" alt="">
				<span>{{ p.name }}</span>
			</button>
			<button v-if="next" type="button" class="card next" :aria-label="`Research ${next.name}`" @click="research(next)">
				<img :src="icon(next.id)" alt="">
				<span>Research</span>
			</button>
			<p v-if="!owned.length && !next" class="none">Nothing here yet.</p>
		</div>
		<p v-else class="hint">Research parts in the sky above the rocket. What you research waits in the drawer.</p>
	</section>
</template>

<style scoped>
.drawer { width: 272px; padding: 10px 12px 12px; border-radius: var(--radius); }
.tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; margin-bottom: 10px; }
.tabs button {
	padding: 6px 0;
	font: 600 11px var(--mono);
	letter-spacing: 0.14em;
	text-transform: uppercase;
	color: var(--ink-mute);
	background: none;
	border: 1px solid var(--rule);
	border-radius: var(--radius);
	cursor: pointer;
	white-space: nowrap;
}
.tabs button.on { color: var(--ink); background: var(--accent-lo); border-color: var(--accent); }
.kinds { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 10px; }
.kinds button {
	position: relative;
	padding: 3px 7px;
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
.grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.card {
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 2px;
	min-width: 0;
	padding: 5px 2px 4px;
	background: rgba(8, 11, 18, 0.7);
	border: 1px solid var(--rule);
	border-radius: var(--radius);
	color: var(--ink);
	cursor: grab;
	touch-action: none;
}
.card:hover { border-color: var(--accent); }
.card img { width: 40px; height: 40px; image-rendering: pixelated; pointer-events: none; }
.card span { width: 100%; font-size: 9.5px; line-height: 1.2; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.card.used { border-color: rgba(106, 169, 255, 0.45); }
.card.held { opacity: 0.4; }
.card.fresh::after { content: ''; position: absolute; top: 4px; right: 4px; width: 5px; height: 5px; background: var(--accent); border-radius: 50%; }
.card.next { cursor: pointer; border-style: dashed; }
.card.next img { filter: brightness(0); opacity: 0.5; }
.card.next span { color: var(--accent); font: 9.5px var(--mono); }
.none, .hint { grid-column: 1 / -1; margin: 0; font-size: 12px; line-height: 1.45; color: var(--ink-mute); }
</style>
