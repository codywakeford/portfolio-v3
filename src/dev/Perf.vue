<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import type { Loop } from '../world/loop'
import type { Renderer } from '../world/render'

// Dev only: what a frame costs. CPU is the frame's own work in JavaScript; GPU is the GPU's time on
// it, where the browser says; fps is how often frames actually came.
const props = defineProps<{ loop: Loop, renderer: Renderer }>()

const line = ref('')
const timer = setInterval(() => {
	const l = props.loop.stats()
	const r = props.renderer.stats()
	const gpu = r.gpu === null ? 'n/a' : `${r.gpu.toFixed(2)} ms`
	line.value = `cpu ${l.cpu.toFixed(2)} ms · gpu ${gpu} · ${l.fps.toFixed(0)} fps · ${r.quads} quads · ${r.sprites} sprites, ${r.baked} baked`
}, 500)
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
	<code class="perf">{{ line }}</code>
</template>

<style scoped>
.perf { font: 11px var(--mono); color: var(--accent); background: rgba(3, 4, 7, 0.8); padding: 3px 6px; border-radius: var(--radius); white-space: nowrap; }
</style>
