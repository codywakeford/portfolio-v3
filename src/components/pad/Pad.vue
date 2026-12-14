<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Game } from '../../game'
import { height, pad, reach } from '../../world/art'
import { art } from '../../game/ship'
import Status from './Status.vue'
import Stats from './Stats.vue'
import Tree from './Tree.vue'
import Result from './Result.vue'
import Hud from './Hud.vue'
import type { Input } from '../../game/flight/physics'

// The hangar at the foot of the page: on the left what you have, what the rocket adds up to and the
// launch; and the rocket itself, which opens the research tree in the sky above it when it's clicked:
// every upgrade and every rocket is bought there. In flight all of that gives way to the
// game's HUD.
const props = defineProps<{ depth: number }>()
const game = inject<Game>('game')
if (!game) throw new Error('Pad: no game provided')

const el = ref<HTMLElement | null>(null)
const side = ref<HTMLElement | null>(null)
const size = ref({ w: 0, h: 0, vw: 0, vh: 0, side: 0 })
// side: where the panels on the left end, which the tree keeps clear of
const measure = () => {
	if (!el.value) return
	const panels = side.value?.getBoundingClientRect().right ?? 0
	size.value = { w: el.value.clientWidth, h: el.value.clientHeight, vw: window.innerWidth, vh: window.innerHeight, side: panels - el.value.getBoundingClientRect().left }
}
// where the rocket stands, in this element's pixels: the world centres it on the window
const hangar = game.hangar
const ppm = computed(() => hangar.ppm.value)
const deck = computed(() => pad(art(hangar.now.value.ship.pad)).deck)
const foot = computed(() => ({ x: size.value.vw / 2, y: size.value.h - props.depth - deck.value * ppm.value }))
const top = computed(() => foot.value.y - height(hangar.now.value.build) * ppm.value)
// the tree's root sits over the nose, and over the pad's tower and beacon if it has one, so the tree
// never covers the pad
const LIFT = 78  // px between the root's middle and the highest of them
const crown = computed(() => {
	const beacon = pad(art(hangar.now.value.ship.pad)).beacon
	const ground = foot.value.y + deck.value * ppm.value
	return Math.min(top.value, beacon ? ground + beacon.y * ppm.value : top.value) - LIFT
})
const MARGIN = 24  // px the tree keeps from the panels and the window's edge
// the rocket, as something to click
const body = computed(() => {
	const w = reach(hangar.now.value.build) * ppm.value
	return { left: foot.value.x - w, top: top.value, width: w * 2, height: foot.value.y - top.value }
})

// Esc, or a click on the open sky, closes the tree
const close = () => {
	hangar.ui.open = false
}
// on a short screen the page pans up to show the whole tree, and back down to the pad when it closes;
// panned, the page's words are veiled so the tree doesn't sit on them
const panned = ref(false)
const pan = (px: number) => {
	if (px <= 0) return
	panned.value = true
	window.scrollBy({ top: -px, behavior: 'smooth' })
}
watch(() => hangar.ui.open, open => {
	if (open || !panned.value) return
	panned.value = false
	window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })
})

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
	<div ref="el" class="pad" @click="close">
		<template v-if="size.h && game.phase.value === 'pad'">
			<button
				class="rocket" type="button" :class="{ open: hangar.ui.open }" aria-label="The advancement tree"
				:style="{ left: `${body.left}px`, top: `${body.top}px`, width: `${body.width}px`, height: `${body.height}px` }"
				@click.stop="hangar.toggle()"
			/>
			<div v-if="hangar.ui.open && panned" class="veil" />
			<Tree v-if="hangar.ui.open" :game="game" :x="foot.x" :y="crown" :roof="size.h - size.vh" :left="size.side + MARGIN" :right="size.vw - MARGIN" @short="pan" />
		</template>
		<Hud v-if="game.phase.value !== 'pad'" :game="game" @end="game.abandon()" />
		<Result :game="game" @back="back" />
		<div v-if="game.phase.value === 'pad'" class="dock">
			<div ref="side" class="side">
				<Status :game="game" @click.stop />
				<Stats :game="game" @launch="launch" />
			</div>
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
.side { display: grid; gap: 8px; pointer-events: none; }
.side > * { pointer-events: auto; }
.veil { position: fixed; inset: 0; background: rgba(3, 5, 10, 0.9); pointer-events: none; }
.rocket { position: absolute; padding: 0; background: none; border: 0; cursor: pointer; }
.narrow { display: none; }

@media (max-width: 900px) {
	.pad { display: none; }
	.narrow { display: block; position: absolute; left: 20px; right: 20px; bottom: 64px; margin: 0; }
}
</style>
