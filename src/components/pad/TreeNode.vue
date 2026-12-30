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
// star, so what's deep down a branch is there to be found but not yet known. A part at its top and on
// the rocket has nothing left to ask: it draws in to a small lit one. branch: what kind of upgrade this
// is the first of.
const props = defineProps<{ game: Game, id: string, rocket: boolean, side: boolean, x: number, y: number, seen: 'full' | 'dim' | 'fog', color: string, lit: boolean, small?: boolean, branch?: string | null, tap?: boolean, chosen?: boolean }>()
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
}
const say = computed(() => SAY[offer.value.kind](offer.value))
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
	// a finger looks first: its card takes it
	if (props.tap) return emit('enter', props.id)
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
		:class="[offer.kind, seen, { spent: offer.kind === 'max' && offer.on, rocket: rocket, part: !rocket, side: side, usable: usable, lit: lit, chosen: chosen, small: small, off: off }]"
		:style="{ left: `${x}px`, top: `${y}px`, '--line': color }"
		@mouseenter="emit('enter', id)" @mouseleave="emit('leave')" @click.stop="click" @contextmenu="right"
	>
		<i v-if="name" class="lineage">{{ name }}</i>
		<span v-if="seen === 'fog'" class="star" />
		<span v-else class="frame"><img :src="rocket ? rocketIcon(id) : icon(id)" alt=""></span>
		<span v-if="pips && seen !== 'fog' && !(offer.kind === 'max' && offer.on)" class="pips"><i v-for="l in LEVELS" :key="l" :class="{ on: level >= l }" /></span>
		<i v-if="seen === 'full'" class="say" :class="{ price: priced }">{{ say }}</i>
		<i v-if="branch" class="branch">{{ branch }}</i>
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
.rocket .frame { width: 74px; height: 116px; }
.rocket .frame img { width: 60px; height: 104px; image-rendering: pixelated; }
.rocket.small .frame { width: 44px; height: 70px; }
.rocket.small .frame img { width: 30px; height: 52px; }
.part .frame { width: 62px; height: 62px; }
.part .frame img { width: 52px; height: 52px; image-rendering: pixelated; }
.side .frame { border-radius: 50%; }
.lineage { position: absolute; bottom: 100%; margin-bottom: 4px; font-style: normal; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--line); text-shadow: 2px 2px 0 #000; white-space: nowrap; }

/* yours, and for sale: the lineage's colour; what you can buy now lifts a little */
.owned .frame, .upgrade .frame, .max .frame, .flying .frame { border-color: var(--line); }
.max .frame { background: color-mix(in srgb, var(--line) 16%, #080b12); }
.buy.usable .frame, .upgrade.usable .frame { box-shadow: 0 0 0 1px var(--line), 0 0 14px color-mix(in srgb, var(--line) 45%, transparent), 3px 3px 0 rgba(0, 0, 0, 0.5); }
.usable:hover .frame { background: rgba(20, 30, 50, 0.96); transform: translateY(-2px); }
.chosen .frame { outline: 2px solid var(--ink); outline-offset: 3px; }
.lit .frame { border-color: var(--line); }

/* a step past what's yours, or closed: there, but dim */
.dim .frame { background: rgba(14, 12, 26, 0.72); box-shadow: none; }
.dim img { filter: saturate(0.45) brightness(0.6); }

/* unknown: a star, its place in the constellation */
.star { width: 6px; height: 6px; background: #cfd6e6; opacity: 0.55; box-shadow: 0 0 10px 2px color-mix(in srgb, var(--line) 60%, transparent); }
.rocket .star { width: 10px; height: 10px; opacity: 0.9; transform: rotate(45deg); }
/* done with: small, and lit */
.part.spent .frame { width: 42px; height: 42px; box-shadow: 0 0 12px color-mix(in srgb, var(--line) 35%, transparent); }
.part.spent .frame img { width: 26px; height: 26px; }
.part.spent .say { display: none; }
.branch { font-style: normal; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: #d8dcea; text-shadow: 1px 1px 0 #000, -1px 0 0 #000, 0 -1px 0 #000; }
.pips { display: flex; gap: 3px; }
.pips i { width: 14px; height: 5px; background: rgba(255, 255, 255, 0.14); }
.pips i.on { background: var(--line); }
.say { font-style: normal; font-size: 11px; color: var(--ink-soft); white-space: nowrap; text-shadow: 2px 2px 0 #000; padding: 0 4px; background: #05080e; }
.say.price { color: var(--coin); }
.node:not(.usable) .say.price { color: color-mix(in srgb, var(--coin) 45%, #555); }
.flying .say, .owned .say, .max .say { color: var(--line); }
/* a rocket not yet reached: its shape, in its family's colour */
.rocket.dim .frame { border-color: color-mix(in srgb, var(--line) 55%, #14101f); }
.rocket.dim img { filter: brightness(0) invert(0.62); opacity: 0.75; }
.dim .say { opacity: 0.6; }
/* yours, but not on the ship: its colour faded, the picture greyed, Fit in its colour */
.off .frame { border-style: dashed; border-color: color-mix(in srgb, var(--line) 55%, #222); background: rgba(8, 11, 18, 0.92); }
.off img { filter: saturate(0.2) brightness(0.65); }
.off .say { color: var(--line); }
.off:hover img { filter: none; }
</style>
