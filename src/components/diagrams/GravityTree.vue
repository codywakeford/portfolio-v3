<script setup lang="ts">
// How does one particle feel a crowd without counting everyone in it?
import Diagram from './Diagram.vue'

// the scene is a square 240 across, at (1, 10); each cut is a square's corner and size, halved both ways
const cuts = [[0, 0, 240], [120, 0, 120], [0, 120, 120], [180, 0, 60], [0, 180, 60], [180, 30, 30]]
const far = [[196, 22], [203, 38], [218, 18], [226, 33], [189, 47], [201, 52], [231, 50], [215, 50]]
const near = [[18, 222], [44, 196], [82, 148], [98, 214]]
</script>

<template>
	<Diagram
		:width="700" :height="260"
		caption="The blue particle takes the far square as a single pull, and looks inside the ones near it."
		label="A square scene cut into quarters wherever particles gather. A particle in the bottom left feels the crowded square at the top right as one pull towards its centre of mass, and feels its few neighbours one at a time."
	>
		<g transform="translate(1 10)">
			<rect class="box" width="240" height="240" />
			<rect class="hot" x="180" width="60" height="60" />
			<path
				v-for="([x, y, s], i) in cuts" :key="`c${i}`" fill="none" stroke="var(--rule-strong)"
				:d="`M${x + s / 2} ${y} V${y + s} M${x} ${y + s / 2} H${x + s}`"
			/>
			<circle v-for="([x, y], i) in far" :key="`f${i}`" :cx="x" :cy="y" r="2.5" fill="var(--ink-soft)" />
			<circle v-for="([x, y], i) in near" :key="`n${i}`" :cx="x" :cy="y" r="2.5" fill="var(--ink-soft)" />
			<path class="line" d="M54 214 L203 44" marker-end="url(#tip)" stroke-width="2" />
			<path v-for="([x, y], i) in near" :key="`l${i}`" class="line" :d="`M50 218 L${x} ${y}`" stroke-dasharray="3 3" />
			<circle cx="50" cy="218" r="5" fill="var(--accent)" />
			<circle cx="209" cy="37" r="5" fill="none" stroke="var(--accent)" stroke-width="2" />
		</g>
		<text class="tag accent" x="290" y="46">FAR AWAY</text>
		<text x="290" y="68">One pull, towards the square's centre of mass.</text>
		<text class="sub" x="290" y="88">Eight particles for the price of one.</text>
		<text class="tag accent" x="290" y="186">CLOSE BY</text>
		<text x="290" y="208">Open the square and take each one by itself.</text>
		<text class="sub" x="290" y="228">Here the differences matter.</text>
	</Diagram>
</template>
