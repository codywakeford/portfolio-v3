<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Game } from '../../game'
import type { Which } from '../../game/hangar'
import { format } from './format'
import { rocketIcon } from './icon'
import Tree, { type Extent } from './Tree.vue'

// The research trees on a phone: the same fan, over the whole screen and dragged about, starting at the
// rocket it grows from. A tap shows what a node is, with a button to take it.
const props = defineProps<{ game: Game, which: Which }>()
const emit = defineEmits<{ close: [] }>()
const hangar = props.game.hangar
const EDGE = { side: 30, top: 80, foot: 250 }  // px round the fan: under it, room for the card
const HUB = 74   // px round the rocket kept clear

const box = ref<HTMLElement | null>(null)
const size = ref({ w: 0, h: 0 })
// how far the fan reaches from its hub
const reach = ref<Extent>({ left: 0, right: 0, up: 0, down: 0 })
// as wide as it reaches, the hub wherever that puts it, and never narrower than the screen
const at = computed(() => {
	const left = Math.max(reach.value.left + EDGE.side, size.value.w / 2)
	const right = Math.max(reach.value.right + EDGE.side, size.value.w / 2)
	const up = Math.max(reach.value.up + EDGE.top, size.value.h - EDGE.foot)
	return { x: left, y: up, w: left + right, h: up + EDGE.foot }
})
const measure = () => {
	if (box.value) size.value = { w: box.value.clientWidth, h: box.value.clientHeight }
}
// the hub in the middle, near the foot, with what grows from it above
const centre = async () => {
	await nextTick()
	box.value?.scrollTo({ left: at.value.x - size.value.w / 2, top: at.value.h, behavior: 'instant' })
}
const show = (which: Which) => { if (hangar.ui.open !== which) hangar.toggle(which) }
// what's tapped slides to the middle, clear of its card
const look = (e: MouseEvent) => {
	if (e.target instanceof Element) e.target.closest('.node')?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' })
}
const key = (e: KeyboardEvent) => { if (e.key === 'Escape') emit('close') }
watch(() => [props.which, props.game.state.rocket, size.value.w], centre)
onMounted(() => {
	measure()
	void centre()
	window.addEventListener('resize', measure)
	window.addEventListener('keydown', key)
	document.documentElement.style.overflow = 'hidden'
})
onBeforeUnmount(() => {
	window.removeEventListener('resize', measure)
	window.removeEventListener('keydown', key)
	if (props.game.phase.value === 'pad') document.documentElement.style.overflow = ''
})
</script>

<template>
	<div class="research" role="dialog" aria-label="Upgrades">
		<header class="head">
			<button type="button" class="tab" :class="{ on: which === 'rocket' }" @click="show('rocket')">Rocket</button>
			<button type="button" class="tab" :class="{ on: which === 'pad' }" @click="show('pad')">Launch pad</button>
			<p class="coins">{{ format.coins(game.state.coins) }}</p>
			<button type="button" class="shut" aria-label="Close" @click="emit('close')">✕</button>
		</header>
		<div ref="box" class="sky" @click.capture="look">
			<div class="all" :style="{ width: `${at.w}px`, height: `${at.h}px` }">
				<img class="hub" :src="rocketIcon(game.state.rocket)" alt="" :style="{ left: `${at.x}px`, top: `${at.y}px` }">
				<Tree
					v-if="size.w" :key="which" :game="game" :which="which" :x="at.x" :y="at.y" :hub="HUB" :foot="at.y + 60"
					:roof="0" :width="size.w" :avoid="[]" :tap="true" :free="true" @reach="reach = $event"
				/>
			</div>
		</div>
	</div>
</template>

<style scoped>
.research { position: fixed; inset: 0; z-index: 20; display: flex; flex-direction: column; background: rgba(6, 7, 16, 0.93); font-family: var(--pixel); }
.head { display: flex; align-items: center; gap: 4px; padding: calc(8px + env(safe-area-inset-top)) 8px 8px 12px; border-bottom: 1px solid var(--rule-strong); }
button { font-family: var(--pixel); -webkit-tap-highlight-color: transparent; }
.tab { height: 44px; padding: 0 10px; font-size: 12px; color: var(--ink-mute); background: none; border: 0; border-bottom: 2px solid transparent; }
.tab.on { color: var(--ink); border-color: var(--accent); }
.coins { margin: 0 0 0 auto; font-size: 16px; color: var(--coin); }
.shut { width: 44px; height: 44px; font: 18px var(--sans); color: var(--ink); background: none; border: 0; }
.sky { position: relative; flex: 1; min-height: 0; overflow: auto; overscroll-behavior: contain; scrollbar-width: none; }
.sky::-webkit-scrollbar { display: none; }
.all { position: relative; }
.hub { position: absolute; width: 60px; height: 104px; transform: translate(-50%, -50%); image-rendering: pixelated; }
</style>
