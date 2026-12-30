<script setup lang="ts">
import { onMounted, provide, ref, watch } from 'vue'
import World from './components/World.vue'
import { Game } from './game'
import Sidebar from './components/Sidebar.vue'
import Ground from './components/Ground.vue'
import Lightbox from './components/Lightbox.vue'

// the world draws the land where the page's ground is
const ground = ref<InstanceType<typeof Ground> | null>(null)
const line = () => ground.value?.line() ?? null

// the game lives with the page: the pad at its foot is the hangar. Its save is the browser's, so
// it loads once the page is in one (not while pre-rendering)
const game = Game()
provide('game', game)
onMounted(() => game.load(window.localStorage))

// in flight, and while a research tree's open, the page steps aside: the writing fades and the page holds still at the pad
watch(game.phase, phase => {
	document.documentElement.style.overflow = phase === 'pad' ? '' : 'hidden'
})
</script>

<template>
	<World :ground="line" :play="game.play" />
	<div class="shell" :class="{ away: game.phase.value !== 'pad', aside: game.hangar.ui.open !== null }">
		<Sidebar />
		<main class="main">
			<RouterView />
		</main>
	</div>
	<Ground ref="ground" />
	<Lightbox />
</template>

<style scoped>
.shell {
	max-width: var(--shell);
	margin: 0 auto;
	padding: 36px var(--gutter) 0;
	display: grid;
	grid-template-columns: var(--nav) minmax(0, 1fr);
	gap: 64px;
	align-items: start;
}
.main { min-width: 0; }
.shell { transition: opacity 0.4s; }
.shell.aside { opacity: 0.06; pointer-events: none; }
.shell.away { opacity: 0; pointer-events: none; }

@media (max-width: 900px) {
	.shell { grid-template-columns: minmax(0, 1fr); padding: calc(var(--bar) + 40px) 20px 0; }
}
</style>
