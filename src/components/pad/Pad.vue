<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Game } from '../../game'
import { height, pad } from '../../world/art'
import { art } from '../../game/rocket'
import { PPM } from '../../world/camera'
import Status from './Status.vue'
import Stats from './Stats.vue'
import Rocket from './Rocket.vue'
import Tree from './Tree.vue'
import Result from './Result.vue'
import type { Input } from '../../game/flight/physics'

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
const deck = computed(() => pad(art(game.state.loadout.pad)).deck)
const foot = computed(() => ({ x: size.value.vw / 2, y: size.value.h - props.depth - deck.value * PPM }))
const top = computed(() => foot.value.y - height(game.art.value) * PPM)

const close = () => {
	game.ui.open = null
	game.ui.preview = null
}

// Space launches once the pad has the bottom of the screen; the page jumps the rest of the way
const near = () => el.value !== null && el.value.getBoundingClientRect().top < window.innerHeight * 0.45
const launch = () => {
	window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
	game.launch()
}
const back = () => game.back()

const HELD: Record<string, keyof Input> = {
	KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
	KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
}
const typing = (e: KeyboardEvent) => e.target instanceof HTMLElement && e.target.closest('input, textarea, select') !== null
const release = () => {
	for (const k of Object.values(HELD)) game.input[k] = false
}
const key = (e: KeyboardEvent) => {
	if (typing(e)) return
	const phase = game.phase.value
	const held = HELD[e.code]
	if (held && phase === 'flight') {
		e.preventDefault()
		game.input[held] = true
		return
	}
	if (e.code === 'Space') {
		if (phase === 'pad' && near()) {
			e.preventDefault()
			if (!e.repeat) launch()
		}
		else if (phase === 'flight') e.preventDefault()
		else if (phase === 'result') {
			e.preventDefault()
			if (!e.repeat) back()
		}
		return
	}
	if ((e.code === 'Enter' || e.code === 'KeyR') && phase === 'result') {
		e.preventDefault()
		back()
		return
	}
	if (e.key === 'Escape') {
		if (phase === 'pad') close()
		else game.abandon()
	}
}
const up = (e: KeyboardEvent) => {
	const held = HELD[e.code]
	if (held) game.input[held] = false
}
let observer: ResizeObserver | null = null
onMounted(() => {
	measure()
	observer = new ResizeObserver(measure)
	if (el.value) observer.observe(el.value)
	window.addEventListener('resize', measure)
	window.addEventListener('keydown', key)
	window.addEventListener('keyup', up)
	window.addEventListener('blur', release)
})
onBeforeUnmount(() => {
	observer?.disconnect()
	window.removeEventListener('resize', measure)
	window.removeEventListener('keydown', key)
	window.removeEventListener('keyup', up)
	window.removeEventListener('blur', release)
})
</script>

<template>
	<div ref="el" class="pad" @click="close">
		<template v-if="size.h && game.phase.value === 'pad'">
			<Tree :game="game" :top="top" :x="foot.x + 210" :from="{ x: foot.x, y: top }" />
			<Rocket :game="game" :foot="foot" :ppm="PPM" :deck="deck" />
		</template>
		<Result :game="game" @back="back" />
		<div class="dock">
			<Status :game="game" @click.stop />
			<Stats :game="game" @click.stop @launch="launch" />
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
