<script setup lang="ts">
import { computed, defineAsyncComponent, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Game } from '../../game'
import { height, pad, reach } from '../../world/art'
import { art } from '../../game/ship'
import Status from './Status.vue'
import Stats from './Stats.vue'
import Tree, { type Box } from './Tree.vue'
import Result from './Result.vue'
import Hud from './Hud.vue'

const Tune = import.meta.env.DEV ? defineAsyncComponent(() => import('../../dev/Tune.vue')) : null
import type { Input } from '../../game/flight/physics'
import type { Which } from '../../game/hangar'
import type { Side } from '../../game/flight/dash'

// The hangar at the foot of the page: in the screen's left corner what you have; in its right what the rocket adds
// up to and the launch; and the rocket itself, which opens the research tree in the sky above it when it's clicked:
// every upgrade and every rocket is bought there. In flight all of that gives way to the
// game's HUD.
const props = defineProps<{ depth: number }>()
const game = inject<Game>('game')
if (!game) throw new Error('Pad: no game provided')

const el = ref<HTMLElement | null>(null)
const left = ref<HTMLElement | null>(null)
const right = ref<HTMLElement | null>(null)
const size = ref({ w: 0, h: 0, vw: 0, vh: 0 })
// the panels' boxes in this element's pixels, which the tree keeps clear of
const panels = ref<Box[]>([])
const measure = () => {
	if (!el.value) return
	size.value = { w: el.value.clientWidth, h: el.value.clientHeight, vw: window.innerWidth, vh: window.innerHeight }
	const at = el.value.getBoundingClientRect()
	panels.value = [left.value, right.value].flatMap(p => {
		if (!p) return []
		const b = p.getBoundingClientRect()
		return [{ left: b.left - at.left, top: b.top - at.top, right: b.right - at.left, bottom: b.bottom - at.top }]
	})
}
// where the rocket stands, in this element's pixels: the world centres it on the window
const hangar = game.hangar
const ppm = computed(() => hangar.ppm.value)
const deck = computed(() => pad(art(hangar.now.value.ship.pad)).deck)
const foot = computed(() => ({ x: size.value.vw / 2, y: size.value.h - props.depth - deck.value * ppm.value }))
const top = computed(() => foot.value.y - height(hangar.now.value.build) * ppm.value)
// the tree fans out over the rocket, its hub the rocket's middle, kept clear around the rocket
const CLEAR = 28  // px between the rocket and the tree's first lines
const hub = computed(() => ({
	x: foot.value.x,
	y: (top.value + foot.value.y) / 2,
	r: Math.max((foot.value.y - top.value) / 2, reach(hangar.now.value.build) * ppm.value) + CLEAR,
}))
// the rocket, as something to click for its research
const body = computed(() => {
	const w = reach(hangar.now.value.build) * ppm.value
	return { left: foot.value.x - w, top: top.value, width: w * 2, height: foot.value.y - top.value }
})
// and the pad, its tower and all, for the pad's tree: under the rocket, which is clicked first
const site = computed(() => {
	const here = pad(art(hangar.now.value.ship.pad))
	const ground = foot.value.y + here.deck * ppm.value
	const w = here.size.w * ppm.value
	const h = here.size.h * ppm.value
	return { left: foot.value.x - w / 2, top: ground - h, width: w, height: h }
})

// a tree is the player's own: a borrowed rocket goes back first
const open = (which: Which) => {
	if (hangar.loan.value) game.handBack()
	hangar.toggle(which)
}
// Esc, or a click on the open sky, closes the tree
const close = () => {
	hangar.ui.open = null
}
// on a short screen the page pans up to show the whole tree, and back down to the pad when it closes;
// panned, the page's words are veiled, lightly, so the tree reads over them without the scene going dark
const panned = ref(false)
const pan = (px: number) => {
	if (px <= 0) return
	panned.value = true
	window.scrollBy({ top: -px, behavior: 'smooth' })
}
watch(() => hangar.ui.open, open => {
	if (open) measure()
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
const back = () => game.leave()

// Q and E dash left and right, with jets
const DASH: Record<string, Side> = { KeyQ: -1, KeyE: 1 }
const HELD: Record<string, keyof Input> = {
	KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
	KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
}
const typing = (e: KeyboardEvent) => e.target instanceof HTMLElement && e.target.closest('input, textarea, select') !== null
const release = () => {
	for (const k of Object.values(HELD)) game.input[k] = false
	game.pointer.down = false
}
// the mouse over the sky while a turret flies: where it aims, and the button fires it
const aim = (e: MouseEvent) => {
	game.pointer.x = e.clientX
	game.pointer.y = e.clientY
	game.pointer.over = true
}
const trigger = (e: MouseEvent, down: boolean) => {
	if (e.button !== 0) return
	aim(e)
	game.pointer.down = down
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
	const side = DASH[e.code]
	if (side && phase === 'flight') {
		e.preventDefault()
		if (!e.repeat) game.dash(side)
		return
	}
	if (e.code === 'Space') {
		if (phase === 'pad' && near()) {
			e.preventDefault()
			if (!e.repeat) launch()
		}
		// nothing left to fly: straight up again; else it's the next stage
		else if (phase !== 'pad') {
			e.preventDefault()
			if (e.repeat) return
			if (!game.over()) return game.stage()
			back()
			launch()
		}
		return
	}
	if ((e.code === 'Enter' || e.code === 'KeyR') && phase !== 'pad') {
		e.preventDefault()
		if (e.repeat || !game.over()) return
		back()
		if (hangar.loan.value) game.handBack()
		return
	}
	if (e.code === 'KeyM' && !e.repeat && (phase !== 'pad' || near())) return game.sound.toggle(localStorage)
	if (e.key === 'Escape') {
		if (phase === 'pad') close()
		else if (phase === 'flight') game.land()
		else back()
	}
}
const up = (e: KeyboardEvent) => {
	const held = HELD[e.code]
	if (held) game.input[held] = false
}
let observer: ResizeObserver | null = null
onMounted(() => {
	measure()
	game.sound.load(localStorage)
	observer = new ResizeObserver(measure)
	if (el.value) observer.observe(el.value)
	window.addEventListener('resize', measure)
	window.addEventListener('keydown', key)
	window.addEventListener('keyup', up)
	window.addEventListener('blur', release)
})
onBeforeUnmount(() => {
	game.sound.quiet()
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
				class="site" type="button" aria-label="The launch pad's tree"
				:style="{ left: `${site.left}px`, top: `${site.top}px`, width: `${site.width}px`, height: `${site.height}px` }"
				@click.stop="open('pad')" @mouseenter="hangar.ui.pointing = 'pad'" @mouseleave="hangar.ui.pointing = null"
			/>
			<button
				class="rocket" type="button" aria-label="The rocket's research"
				:style="{ left: `${body.left}px`, top: `${body.top}px`, width: `${body.width}px`, height: `${body.height}px` }"
				@click.stop="open('rocket')" @mouseenter="hangar.ui.pointing = 'rocket'" @mouseleave="hangar.ui.pointing = null"
			/>
			<div v-if="hangar.ui.open && panned" class="veil" />
			<Tree v-if="hangar.ui.open" :key="hangar.ui.open" :game="game" :which="hangar.ui.open" :x="hub.x" :y="hub.y" :hub="hub.r" :foot="foot.y" :roof="size.h - size.vh" :width="size.vw" :avoid="panels" @short="pan" />
		</template>
		<div
			v-if="game.flying.value && game.armed.value" class="aim"
			@mousemove="aim" @mousedown.prevent="trigger($event, true)" @mouseup="trigger($event, false)"
			@mouseleave="game.pointer.over = false; game.pointer.down = false" @contextmenu.prevent @click.stop
		/>
		<Hud v-if="game.flying.value" :game="game" @end="game.land()" />
		<component :is="Tune" v-if="Tune" :game="game" />
		<Result :game="game" />
		<div v-if="game.phase.value === 'pad'" class="dock">
			<div ref="left" class="side">
				<Status :game="game" @click.stop />
			</div>
			<div ref="right" class="side">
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
	bottom: 24px;
	padding: 0 24px;
	display: flex;
	justify-content: space-between;
	align-items: flex-end;
	pointer-events: none;
}
.dock > * { pointer-events: auto; }
.side { display: grid; gap: 8px; pointer-events: none; }
.side > * { pointer-events: auto; }
.aim { position: fixed; inset: 0; z-index: 3; cursor: crosshair; }
.veil { position: fixed; inset: 0; background: rgba(3, 5, 10, 0.25); pointer-events: none; }
.rocket, .site { position: absolute; padding: 0; background: none; border: 0; cursor: pointer; }
.narrow { display: none; }

@media (max-width: 900px) {
	.pad { display: none; }
	.narrow { display: block; position: absolute; left: 20px; right: 20px; bottom: 64px; margin: 0; }
}
</style>
