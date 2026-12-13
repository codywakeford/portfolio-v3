<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { World } from '../world'

// The world behind the page, drawn in characters. The ground's place on screen comes from the page.
const props = defineProps<{ ground: () => number | null }>()

const canvas = ref<HTMLCanvasElement | null>(null)
let world: World | null = null

onMounted(async () => {
	if (!canvas.value) throw new Error('World: no canvas')
	const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
	try {
		world = await World({ canvas: canvas.value, ground: props.ground, still: still })
	}
	catch (error) {
		// the page still reads on the plain night behind it; say why the sky is missing
		console.error('The world behind the page could not start:', error)
		return
	}
	world.loop.start()
})
onBeforeUnmount(() => world?.dispose())
</script>

<template>
	<div class="world" aria-hidden="true">
		<canvas ref="canvas" class="canvas" />
	</div>
</template>

<style scoped>
.world { position: fixed; inset: 0; z-index: -1; overflow: hidden; background: var(--night); }
.canvas { display: block; }
</style>
