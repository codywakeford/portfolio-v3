<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Game } from '../../game'
import { DECK, height } from '../../world/art'
import { PPM } from '../../world/camera'
import Status from './Status.vue'
import Stats from './Stats.vue'
import Rocket from './Rocket.vue'
import Tree from './Tree.vue'

// The hangar at the foot of the page: what you have on the left, what the rocket adds up to on the
// right, and the rocket itself as the menu, its trees growing into the sky above it.
const props = defineProps<{ depth: number }>()
const game = inject<Game>('game')
if (!game) throw new Error('Pad: no game provided')

const el = ref<HTMLElement | null>(null)
const size = ref({ w: 0, h: 0, vw: 0 })
const measure = () => {
	if (!el.value) return
	size.value = { w: el.value.clientWidth, h: el.value.clientHeight, vw: window.innerWidth }
}
// where the rocket stands, in this element's pixels: the world centres it on the window
const foot = computed(() => ({ x: size.value.vw / 2, y: size.value.h - props.depth - DECK * PPM }))
const top = computed(() => foot.value.y - height(game.art.value) * PPM)

const close = () => {
	game.ui.open = null
	game.ui.preview = null
}
const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
let observer: ResizeObserver | null = null
onMounted(() => {
	measure()
	observer = new ResizeObserver(measure)
	if (el.value) observer.observe(el.value)
	window.addEventListener('resize', measure)
	window.addEventListener('keydown', key)
})
onBeforeUnmount(() => {
	observer?.disconnect()
	window.removeEventListener('resize', measure)
	window.removeEventListener('keydown', key)
})
</script>

<template>
	<div ref="el" class="pad" @click="close">
		<template v-if="size.h">
			<Tree :game="game" :top="top" :x="foot.x + 210" :from="{ x: foot.x, y: top }" />
			<Rocket :game="game" :foot="foot" :ppm="PPM" />
		</template>
		<div class="dock">
			<Status :game="game" @click.stop />
			<Stats :game="game" @click.stop />
		</div>
	</div>
	<p class="narrow eyebrow">The launch pad needs a keyboard and a wider screen.</p>
</template>

<style scoped>
.pad { position: absolute; inset: 0; }
.dock {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 64px;
	max-width: var(--shell);
	margin: 0 auto;
	padding: 0 var(--gutter);
	display: flex;
	justify-content: space-between;
	align-items: flex-end;
	pointer-events: none;
}
.dock > * { pointer-events: auto; }
.narrow { display: none; }

@media (max-width: 900px) {
	.pad { display: none; }
	.narrow { display: block; position: absolute; left: 20px; right: 20px; bottom: 64px; margin: 0; }
}
</style>
