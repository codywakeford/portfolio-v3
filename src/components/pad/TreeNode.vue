<script setup lang="ts">
import { computed } from 'vue'
import type { Game } from '../../game'
import type { Offer } from '../../game/hangar'
import { LEVELS, part } from '../../game/parts'
import { lineage, rocket as rocketOf } from '../../game/rockets'
import { icon, rocketIcon } from './icon'
import { format } from './format'

// One node of the research tree: a part, square with its levels as pips under it (a side node round),
// or a rocket, tall, its lineage named over it (or small, with no name, where there's little room). Under each, what clicking it does: a price, Max, Yours,
// or Fit for a part of yours that's off the ship, drawn dimmer. Right-clicking a part of yours takes it off or puts it on.
// seen: full when it's yours or for sale; dim a step past that, or closed; fog further on, a
// silhouette, so what's deep down a branch is there to be found but not yet known.
const props = defineProps<{ game: Game, id: string, rocket: boolean, side: boolean, x: number, y: number, seen: 'full' | 'dim' | 'fog', color: string, lit: boolean, small?: boolean }>()
const emit = defineEmits<{ enter: [id: string], leave: [], take: [id: string] }>()

const hangar = props.game.hangar
const offer = computed(() => hangar.offer(props.id))
const SAY: Record<Offer['kind'], (o: Offer) => string> = {
	flying: () => 'Flying',
	owned: () => 'Yours',
	upgrade: o => o.kind !== 'upgrade' ? '' : o.on ? format.coins(o.cost) : 'Fit',
	max: o => o.kind === 'max' && !o.on ? 'Fit' : 'Max',
	buy: o => o.kind === 'buy' ? format.coins(o.cost) : '',
	locked: () => 'Locked',
	closed: () => 'Closed',
	planned: () => 'Coming',
}
const say = computed(() => props.seen === 'fog' ? '?' : SAY[offer.value.kind](offer.value))
const usable = computed(() => {
	const o = offer.value
	return o.kind === 'owned' || off.value || ((o.kind === 'buy' || o.kind === 'upgrade') && o.afford)
})
// a part of yours that isn't on the ship
const off = computed(() => (offer.value.kind === 'upgrade' || offer.value.kind === 'max') && !offer.value.on)
const priced = computed(() => (offer.value.kind === 'buy' || offer.value.kind === 'upgrade') && !off.value)
const pips = computed(() => !props.rocket && part(props.id).step !== null)
const level = computed(() => props.game.state.owned[props.id] ?? -1)
const name = computed(() => props.rocket && !props.small && props.seen !== 'fog' ? lineage(rocketOf(props.id).lineage).name : null)

function click() {
	if (usable.value) emit('take', props.id)
}
function right(e: MouseEvent) {
	if (!hangar.swappable(props.id)) return
	e.preventDefault()
	hangar.swap(props.id)
}
</script>

<template>
	<button
		type="button" class="node"
		:class="[offer.kind, seen, { rocket: rocket, part: !rocket, side: side, usable: usable, lit: lit, small: small, off: off }]"
		:style="{ left: `${x}px`, top: `${y}px`, '--line': color }"
		@mouseenter="emit('enter', id)" @mouseleave="emit('leave')" @click.stop="click" @contextmenu="right"
	>
		<i v-if="name" class="lineage">{{ name }}</i>
		<span class="frame"><img :src="rocket ? rocketIcon(id) : icon(id)" alt=""></span>
		<span v-if="pips" class="pips"><i v-for="l in LEVELS" :key="l" :class="{ on: level >= l }" /></span>
		<i class="say" :class="{ price: priced && seen !== 'fog' }">{{ say }}</i>
	</button>
</template>

<style scoped>
.node { position: absolute; transform: translate(-50%, -50%); display: grid; justify-items: center; gap: 5px; padding: 0; background: none; border: 0; color: var(--ink); font-family: var(--pixel); pointer-events: auto; cursor: default; }
.node:not(.fog) { cursor: pointer; }
.frame {
	display: grid;
	place-items: center;
	background: rgba(8, 11, 18, 0.92);
	border: 2px solid var(--rule-strong);
	border-radius: var(--radius);
	box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.5);
	transition: border-color 0.12s, background 0.12s, transform 0.12s;
}
.rocket .frame { width: 66px; height: 102px; }
.rocket .frame img { width: 44px; height: 80px; image-rendering: pixelated; }
.rocket.small .frame { width: 44px; height: 70px; }
.rocket.small .frame img { width: 33px; height: 60px; }
.part .frame { width: 62px; height: 62px; }
.part .frame img { width: 52px; height: 52px; image-rendering: pixelated; }
.side .frame { border-radius: 50%; }
.lineage { position: absolute; bottom: 100%; margin-bottom: 4px; font-style: normal; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--line); text-shadow: 2px 2px 0 #000; white-space: nowrap; }

/* yours, and for sale: the lineage's colour; what you can buy now lifts a little */
.owned .frame, .upgrade .frame, .max .frame, .flying .frame { border-color: var(--line); }
.max .frame { background: color-mix(in srgb, var(--line) 16%, #080b12); }
.buy.usable .frame, .upgrade.usable .frame { box-shadow: 0 0 0 1px var(--line), 0 0 14px color-mix(in srgb, var(--line) 45%, transparent), 3px 3px 0 rgba(0, 0, 0, 0.5); }
.usable:hover .frame { background: rgba(20, 30, 50, 0.96); transform: translateY(-2px); }
.lit .frame { border-color: var(--line); }

/* a step past what's yours, or closed: there, but dim */
.dim .frame { opacity: 0.7; }
.dim img { filter: brightness(0) invert(0.45); }
/* further on: only a shape */
.fog .frame { opacity: 0.5; border-style: dashed; }
.fog img { filter: brightness(0) invert(0.12); }
.fog .pips { opacity: 0.3; }

.pips { display: flex; gap: 3px; }
.pips i { width: 14px; height: 5px; background: rgba(255, 255, 255, 0.14); }
.pips i.on { background: var(--line); }
.say { font-style: normal; font-size: 11px; color: var(--ink-soft); white-space: nowrap; text-shadow: 2px 2px 0 #000; padding: 0 4px; background: #05080e; }
.say.price { color: var(--coin); }
.node:not(.usable) .say.price { color: color-mix(in srgb, var(--coin) 45%, #555); }
.flying .say, .owned .say, .max .say { color: var(--line); }
.dim .say, .fog .say { opacity: 0.6; }
/* yours, but not on the ship: its colour faded, the picture greyed, Fit in its colour */
.off .frame { border-style: dashed; border-color: color-mix(in srgb, var(--line) 55%, #222); background: rgba(8, 11, 18, 0.92); }
.off img { filter: saturate(0.2) brightness(0.65); }
.off .say { color: var(--line); }
.off:hover img { filter: none; }
</style>
