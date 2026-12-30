<script setup lang="ts">
// What does it mean for a memory to have a place?
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="290"
		caption="Two of many named axes. How unusual this morning was is a distance, and why is a direction you can read."
		label="A plane with noise along the bottom and frustration up the side. A cluster of points is a typical Monday. This morning sits far above it, and the gap is mostly along frustration."
	>
		<path class="line" d="M170 250 H560" marker-end="url(#tip)" /><path class="line" d="M170 250 V16" marker-end="url(#tip)" />
		<text class="tag mid" x="365" y="276">noise</text><text class="tag" x="70" y="30">frustration</text>
		<circle class="soft" cx="300" cy="180" r="52" />
		<circle v-for="[x, y] in [[280, 160], [318, 168], [296, 200], [330, 196], [268, 188]]" :key="`${x}`" :cx="x" :cy="y" r="4" fill="var(--ink-soft)" />
		<circle cx="300" cy="180" r="5" fill="var(--accent)" /><text class="sub" x="364" y="186">a typical Monday</text>
		<circle cx="330" cy="50" r="5" fill="var(--coin)" /><text class="sub" x="346" y="54">this morning</text>
		<Arrow d="M302 172 L328 58" /><text class="tag" x="346" y="112">far, mostly in frustration</text>
	</Diagram>
</template>
