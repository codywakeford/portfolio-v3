<script setup lang="ts">
// How does slow thought share a mind with fast reflexes?
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="214"
		caption="One mind, three speeds. The tick never waits for the thought."
		label="Reflexes run on every tick. Sight runs every fourth tick. A slow thought starts beside the ticks, takes many of them, and its answer lands on a later tick."
	>
		<text class="tag" x="0" y="36">reflex</text><text class="tag" x="0" y="92">sight</text><text class="tag" x="0" y="148">thought</text>
		<rect v-for="i in 19" :key="`r${i}`" class="hot" :x="62 + i * 32" y="18" width="14" height="28" rx="2" />
		<rect v-for="i in 5" :key="`s${i}`" class="box" :x="94 + (i - 1) * 128" y="74" width="46" height="28" rx="2" />
		<rect class="soft" x="158" y="130" width="352" height="28" rx="3" /><text x="172" y="149">asks a model, beside the ticks</text>
		<Arrow d="M510 144 H548 V52" />
		<text class="tag" x="560" y="148">lands on a later tick</text>
		<path class="line" d="M94 190 H696" marker-end="url(#tip)" opacity="0.5" /><text class="tag" x="0" y="194">time</text>
	</Diagram>
</template>
