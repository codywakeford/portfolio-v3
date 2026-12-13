<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// The world behind the page. TEMP (2026-12-13): a still night sky, so the glass has something to
// blur; sprint 2's ASCII renderer replaces this whole component.
const canvas = ref<HTMLCanvasElement | null>(null)

onMounted(() => {
	draw()
	window.addEventListener('resize', draw)
})
onBeforeUnmount(() => window.removeEventListener('resize', draw))

function draw() {
	const el = canvas.value
	if (!el) throw new Error('World: no canvas')
	const ratio = window.devicePixelRatio || 1
	el.width = window.innerWidth * ratio
	el.height = window.innerHeight * ratio
	const ctx = el.getContext('2d')
	if (!ctx) throw new Error('World: no 2D context')
	ctx.scale(ratio, ratio)

	// seeded, so the same sky comes back on every resize
	let seed = 7
	const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
	const count = Math.floor(window.innerWidth * window.innerHeight / 2600)
	for (let i = 0; i < count; i++) {
		const x = random() * window.innerWidth
		const y = random() * window.innerHeight
		const bright = random() ** 3
		// stars fade towards the horizon, where there's more air in the way
		const air = 1 - y / window.innerHeight * 0.7
		ctx.fillStyle = `rgba(220, 230, 255, ${(0.15 + bright * 0.8) * air})`
		const size = bright > 0.85 ? 2 : 1
		ctx.fillRect(Math.round(x), Math.round(y), size, size)
	}
}
</script>

<template>
	<div class="world" aria-hidden="true">
		<canvas ref="canvas" class="sky" />
		<div class="haze" />
	</div>
</template>

<style scoped>
.world { position: fixed; inset: 0; z-index: -1; background: var(--night); }
.sky { width: 100%; height: 100%; display: block; }
.haze {
	position: absolute;
	inset: 0;
	background:
		radial-gradient(120% 60% at 50% 115%, rgba(40, 90, 170, 0.16), transparent 60%),
		radial-gradient(40% 30% at 85% 20%, rgba(80, 110, 200, 0.05), transparent 70%);
}
</style>
