<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import { World } from '../world'
import type { Build } from '../world/art'

// in bun dev only, a readout of what a frame costs; the build drops it
const Perf = import.meta.env.DEV ? defineAsyncComponent(() => import('../dev/Perf.vue')) : null

// The world behind the page, drawn as pixel art. The ground's place on screen comes from the page.
const props = defineProps<{ ground: () => number | null, rocket: () => Build }>()

const canvas = ref<HTMLCanvasElement | null>(null)
const world = ref<World | null>(null)

onMounted(() => {
	if (!canvas.value) throw new Error('World: no canvas')
	const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
	try {
		world.value = World({ canvas: canvas.value, ground: props.ground, rocket: props.rocket, still: still })
	}
	catch (error) {
		// the page still reads on the plain night behind it; say why the sky is missing
		console.error('The world behind the page could not start:', error)
		return
	}
	world.value.loop.start()
})
onBeforeUnmount(() => world.value?.dispose())
</script>

<template>
	<div class="world" aria-hidden="true">
		<canvas ref="canvas" class="canvas" />
	</div>
	 <component :is="Perf" v-if="Perf && world" class="perf" :loop="world.loop" :renderer="world.renderer" />
</template>

<style scoped>
.world { position: fixed; inset: 0; z-index: -1; overflow: hidden; background: var(--night); }
.canvas { display: block; }
.perf { position: fixed; left: 12px; bottom: 10px; z-index: 10; }
</style>
