<script setup lang="ts">
import { inject, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import type { Gallery, Tile } from './gallery'

// One canvas the gallery draws into, with a name under it
const props = defineProps<{ name: string, note?: string, paint: Tile['paint'], tall?: boolean }>()

const gallery = inject<Ref<Gallery | null>>('gallery')
if (!gallery) throw new Error('Tile: used outside a gallery')
const canvas = ref<HTMLCanvasElement | null>(null)
let tile: Tile | null = null

// the gallery boots after the tiles mount, and boots again when the cell size changes
onMounted(() => {
	if (!canvas.value) throw new Error('Tile: no canvas')
	tile = { canvas: canvas.value, paint: props.paint }
	watch(gallery, (now, before) => {
		if (!tile) return
		before?.remove(tile)
		now?.add(tile)
	}, { immediate: true })
})
onBeforeUnmount(() => { if (tile) gallery.value?.remove(tile) })
</script>

<template>
	<figure class="tile">
		<canvas ref="canvas" :class="{ tall: tall }" />
		<figcaption>
			<span class="name">{{ name }}</span>
			<span v-if="note" class="note">{{ note }}</span>
		</figcaption>
	</figure>
</template>

<style scoped>
.tile { margin: 0; min-width: 0; }
canvas { display: block; width: 100%; aspect-ratio: 1; border: 1px solid var(--rule); border-radius: var(--radius); }
canvas.tall { aspect-ratio: 16 / 7; }
figcaption { display: flex; flex-direction: column; gap: 2px; margin-top: 8px; }
.name { font-size: 13px; color: var(--ink); }
.note { font: 11px/1.4 var(--mono); color: var(--ink-mute); }
</style>
