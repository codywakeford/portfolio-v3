<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import { World } from '../world'
import type { Play } from '../world/play'

// in bun dev only, a readout of what a frame costs; the build drops it
const Perf = import.meta.env.DEV ? defineAsyncComponent(() => import('../dev/Perf.vue')) : null

// The world behind the page, drawn as pixel art. The ground's place on screen comes from the page.
const props = defineProps<{ ground: () => number | null, play: Play }>()

const canvas = ref<HTMLCanvasElement | null>(null)
const box = ref<HTMLElement | null>(null)
const world = ref<World | null>(null)

onMounted(() => {
	if (!canvas.value) throw new Error('World: no canvas')
	const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
	try {
		world.value = World({ canvas: canvas.value, ground: props.ground, tall: () => box.value?.clientHeight ?? window.innerHeight, play: props.play, still: still })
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
	<div ref="box" class="world" aria-hidden="true">
		<canvas ref="canvas" class="canvas" />
	</div>
	 <component :is="Perf" v-if="Perf && world" class="perf" :loop="world.loop" :renderer="world.renderer" />
</template>

<style scoped>
/* as tall as a phone's window gets, so its address bar sliding away uncovers sky already drawn */
.world { position: fixed; top: 0; left: 0; right: 0; height: 100vh; height: 100lvh; z-index: -1; overflow: hidden; background: var(--night); }
.canvas { display: block; }
.perf { position: fixed; left: 12px; top: 10px; z-index: 10; }
</style>
