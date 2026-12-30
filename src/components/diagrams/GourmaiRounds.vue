<script setup lang="ts">
// Which parts of a recipe can be written at the same time?
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'

const rounds = [
	{ x: 1, title: 'FIRST', hot: 'Name', rest: [] },
	{ x: 184, title: 'THEN', hot: 'Ingredients', rest: ['Origin', 'History', 'Cuisine'] },
	{ x: 367, title: 'THEN', hot: 'Method', rest: ['Nutrition', 'Picture', 'Drinks', 'Diet, allergens'] },
	{ x: 550, title: 'LAST', hot: '', rest: ['Equipment', 'Timings', 'Summary'] },
]
</script>

<template>
	<Diagram
		:width="700" :height="258"
		caption="Everything in a column is written at once. Only the blue parts hold up the next column."
		label="Four rounds of model calls. First the name. Then ingredients, origin, history and cuisine together, which need the name. Then the method, nutrition, picture, drinks, and diet and allergen tags together, which need the ingredients. Last the equipment, timings and summary together, which need the method."
	>
		<g v-for="r in rounds" :key="r.x">
			<text class="tag accent" :x="r.x" y="14">{{ r.title }}</text>
			<Node v-if="r.hot" :x="r.x" :y="26" :w="149" :h="38" kind="hot" :title="r.hot" />
			<Node v-for="(t, i) in r.rest" :key="t" :x="r.x" :y="26 + (i + (r.hot ? 1 : 0)) * 47" :w="149" :h="38" :title="t" />
		</g>
		<Arrow d="M150 45 H180" /><Arrow d="M333 45 H363" /><Arrow d="M516 45 H546" />
	</Diagram>
</template>
