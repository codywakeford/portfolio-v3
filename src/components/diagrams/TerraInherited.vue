<script setup lang="ts">
// How much of today's engine is still Luanti's? The share of each part's lines that git blame traces to the fork
import Diagram from './Diagram.vue'

// measured 2026-12-30: git blame -w from the fork point (7299f67cf), by subsystem
const parts = [
	{ name: 'Graphics library', share: 98 },
	{ name: 'Network transport', share: 90 },
	{ name: 'Map and world state', share: 84 },
	{ name: 'Client rendering', share: 70 },
	{ name: 'Block meshing', share: 54 },
	{ name: 'Interface', share: 2 },
	{ name: 'Planet, matter, physics', share: 0 },
]
const left = 190
const full = 440
</script>

<template>
	<Diagram
		:width="700" :height="parts.length * 32 + 26"
		caption="Share of each part's lines that still come from Luanti, December 2026."
		:label="parts.map(p => `${p.name}: ${p.share}% inherited`).join('. ')"
	>
		<path class="line" :d="`M${left} 4 V${parts.length * 32 + 4}`" opacity="0.35" />
		<g v-for="(part, i) in parts" :key="part.name">
			<title>{{ part.name }}: {{ part.share }}% inherited from Luanti</title>
			<rect x="0" :y="i * 32 + 4" width="700" height="32" fill="transparent" />
			<text x="0" :y="i * 32 + 25">{{ part.name }}</text>
			<path v-if="part.share" :d="`M${left} ${i * 32 + 12} h${part.share / 100 * full - 4} a4 4 0 0 1 4 4 v8 a4 4 0 0 1 -4 4 h-${part.share / 100 * full - 4} z`" fill="var(--accent)" opacity="0.8" />
			<text class="tag" :x="left + part.share / 100 * full + 10" :y="i * 32 + 24">{{ part.share }}%</text>
		</g>
	</Diagram>
</template>
