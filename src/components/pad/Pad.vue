<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Game } from '../../game'
import { height, pad } from '../../world/art'
import { art } from '../../game/ship'
import { icon } from './icon'
import { Hold } from './hold'
import Status from './Status.vue'
import Stats from './Stats.vue'
import Drawer from './Drawer.vue'
import Rocket from './Rocket.vue'
import Tree from './Tree.vue'
import Result from './Result.vue'
import type { Input } from '../../game/flight/physics'

// The hangar at the foot of the page: on the left what you have, what the rocket adds up to and the
// launch; on the right the drawer of parts; and the rocket itself, its sockets taking parts dragged
// or clicked onto them, and a clicked part's research tree growing into the sky above it.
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
const hangar = game.hangar
const hold = Hold({ hangar: hangar })
const ppm = computed(() => hangar.ppm.value)
const deck = computed(() => pad(art(game.state.ship.pad)).deck)
const foot = computed(() => ({ x: size.value.vw / 2, y: size.value.h - props.depth - deck.value * ppm.value }))
const top = computed(() => foot.value.y - height(hangar.now.value.build) * ppm.value)
// the tree grows from above the new-stage socket, which stands 6.5 m over the nose
const crown = computed(() => top.value - 7 * ppm.value)

// Esc puts down what's held, then closes the tree; a click on the open sky closes it too
const close = () => {
	if (hangar.ui.held) hold.cancel()
	else hangar.ui.open = null
}
const sky = () => {
	if (!hangar.ui.held) hangar.ui.open = null
}

// Space launches once the pad has the bottom of the screen; the page jumps the rest of the way
const near = () => el.value !== null && el.value.getBoundingClientRect().top < window.innerHeight * 0.45
const launch = () => {
	if (hangar.now.value.refusal) return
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
	<div ref="el" class="pad" :class="{ holding: hangar.ui.held }" @click="sky">
		<template v-if="size.h && game.phase.value === 'pad'">
			<Tree :game="game" :top="crown" :ground="foot.y" :x="foot.x" :from="{ x: foot.x, y: crown + 8 }" />
			<Rocket :game="game" :hold="hold" :foot="foot" :ppm="ppm" :deck="deck" />
		</template>
		<Result :game="game" @back="back" />
		<div class="dock">
			<div class="side">
				<Status :game="game" @click.stop />
				<Stats :game="game" @launch="launch" />
			</div>
			<Drawer v-if="size.h && game.phase.value === 'pad'" :game="game" :hold="hold" />
		</div>
		<img v-if="hangar.ui.held && hold.at.value" class="held" :src="icon(hangar.ui.held.id)" alt="" :style="{ left: `${hold.at.value.x}px`, top: `${hold.at.value.y}px` }">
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
.side { display: grid; gap: 8px; pointer-events: none; }
.side > * { pointer-events: auto; }
.holding { cursor: grabbing; }
.held { position: fixed; width: 40px; height: 40px; margin: -20px 0 0 -20px; image-rendering: pixelated; pointer-events: none; opacity: 0.85; z-index: 10; }
.narrow { display: none; }

@media (max-width: 900px) {
	.pad { display: none; }
	.narrow { display: block; position: absolute; left: 20px; right: 20px; bottom: 64px; margin: 0; }
}
</style>
