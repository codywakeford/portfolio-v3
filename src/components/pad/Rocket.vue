<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Game } from '../../game'
import { part, type Slot } from '../../game/parts'
import { EXTRAS } from '../../game/rocket'
import { layout, part as artPart } from '../../world/art'
import { icon } from './icon'

// The rocket on the pad as the hangar's menu: each part, and the pad, is an invisible target over
// its pixels. Hovering names it and the world traces it; clicking opens its slot's tree and the
// trace turns blue. Empty slots show where a part would go.
const props = defineProps<{ game: Game, foot: { x: number, y: number }, ppm: number, deck: number }>()

type Target = { key: string, slot: Slot, name: string, left: number, top: number, width: number, height: number, empty: boolean }

const SLOTS = { nose: 'nose', tank: 'body', engine: 'engine', fins: 'fins' } as const

const targets = computed<Target[]>(() => {
	const { x, y } = props.foot
	const m = props.ppm
	const build = props.game.art.value
	const d = build.diameter
	const l = props.game.state.loadout
	const name = (slot: Slot) => {
		const id = slot === 'extra' ? null : l[slot]
		return id ? part(id).name : 'No fins'
	}
	const box = (key: string, slot: Slot, x0: number, y0: number, w: number, h: number, empty = false): Target =>
		({ key: key, slot: slot, name: name(slot), left: x + x0 * m, top: y - (y0 + h) * m, width: w * m, height: h * m, empty: empty })

	const out: Target[] = []
	for (const p of layout(build)) {
		const slot = SLOTS[p.slot]
		// fins stand either side of the body, so they're two targets beside it
		if (p.slot === 'fins') for (const s of [-1, 1]) out.push(box(`fins${s}`, slot, s < 0 ? -d : d / 2, p.y, d / 2, p.h))
		else out.push(box(p.slot, slot, -d / 2, p.y, d, p.h))
	}
	if (!l.fins) {
		// where fins would go: on the body, just above the engine
		const engine = artPart(build.stages[0].engine).h
		for (const s of [-1, 1]) out.push(box(`fins${s}`, 'fins', s < 0 ? -d : d / 2, engine, d / 2, 6, true))
	}
	// the pad: its deck, either side of the rocket, down to the ground
	out.push(box('pad', 'pad', -14, -(props.deck + 1.5), 28, props.deck + 1.5))
	// fins sit over the body, and everything over the pad: on top for the pointer
	const layer = (t: Target) => t.slot === 'pad' ? 0 : t.slot === 'fins' ? 2 : 1
	return out.sort((a, b) => layer(a) - layer(b))
})

// the extra slots: a column of small squares beside the body
const extras = computed(() => {
	const m = props.ppm
	const d = props.game.art.value.diameter
	const fitted = props.game.state.loadout.extras
	return Array.from({ length: EXTRAS }, (_, i) => ({
		id: fitted[i] ?? null,
		left: props.foot.x + d * m + 12,
		top: props.foot.y - 14 * m + i * 34,
	}))
})

const hovered = ref<Target | null>(null)
const hover = (t: Target | null) => {
	hovered.value = t
	props.game.ui.hover = t?.slot ?? null
}
const open = (slot: Slot) => {
	props.game.ui.open = props.game.ui.open === slot ? null : slot
	props.game.ui.preview = null
}
</script>

<template>
	<div class="rocket">
		<button
			v-for="t in targets" :key="t.key" type="button" class="target"
			:class="{ empty: t.empty }"
			:style="{ left: `${t.left}px`, top: `${t.top}px`, width: `${t.width}px`, height: `${t.height}px` }"
			:aria-label="`${t.name}: change the ${t.slot}`"
			@mouseenter="hover(t)" @mouseleave="hover(null)" @click.stop="open(t.slot)"
		/>
		<button
			v-for="(e, i) in extras" :key="`extra${i}`" type="button" class="extra hit"
			:class="{ on: game.ui.open === 'extra' }"
			:style="{ left: `${e.left}px`, top: `${e.top}px` }"
			:aria-label="e.id ? `${part(e.id).name}: change extras` : 'An empty extra slot'"
			@click.stop="open('extra')"
		>
			<img v-if="e.id" :src="icon(e.id)" alt="">
			<span v-else>+</span>
		</button>
		<p v-if="hovered" class="tag" :style="{ left: `${foot.x - game.art.value.diameter * ppm - 12}px`, top: `${hovered.top + hovered.height / 2}px` }">
			<b>{{ hovered.name }}</b> <i>{{ hovered.slot }}</i>
		</p>
	</div>
</template>

<style scoped>
.rocket { position: absolute; inset: 0; pointer-events: none; }
.target, .extra { position: absolute; padding: 0; pointer-events: auto; cursor: pointer; background: transparent; border: 1px solid transparent; border-radius: var(--radius); }
.target:focus-visible { outline: 1px solid var(--accent); }
.target.empty { border: 1px dashed rgba(255, 255, 255, 0.18); }
.extra { width: 28px; height: 28px; display: grid; place-items: center; border: 1px dashed rgba(255, 255, 255, 0.18); color: var(--ink-mute); font: 14px var(--mono); }
.extra img { width: 26px; height: 26px; image-rendering: pixelated; }
.tag {
	position: absolute;
	margin: 0;
	transform: translate(-100%, -50%);
	padding: 4px 8px;
	font-size: 12px;
	white-space: nowrap;
	color: var(--ink);
	background: rgba(5, 7, 11, 0.8);
	border: 1px solid var(--rule);
	border-radius: var(--radius);
	pointer-events: none;
}
.tag i { font: 10px var(--mono); font-style: normal; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-mute); margin-left: 4px; }
</style>
