<script setup lang="ts">
import { GLYPHS, type GlyphId } from './glyphs'

// One of the game's pixel icons (glyphs.ts), drawn crisp at the size its box is given
defineProps<{ of: GlyphId }>()
</script>

<template>
	<svg class="glyph" viewBox="0 0 8 9" shape-rendering="crispEdges" aria-hidden="true">
		<path v-for="([fill, d], i) in GLYPHS[of].runs" :key="i" :fill="fill" :d="d" />
	</svg>
</template>

<style scoped>
.glyph { display: block; flex: none; }
</style>
