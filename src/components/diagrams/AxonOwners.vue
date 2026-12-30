<script setup lang="ts">
// Who decides what, when three people who have never met share one agent?
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="224"
		caption="Three owners, one running agent. Each says only what it's in a position to know."
		label="The mind's author says what the mind needs. The agent's author grants it a model and sets what it may touch. The machine's owner sets the ceiling and has the hardware. All three meet at boot, where everything required is filled or the agent doesn't start."
	>
		<text class="tag accent" x="1" y="14">WROTE THE MIND</text><text class="tag accent" x="251" y="14">MADE THE AGENT</text><text class="tag accent" x="501" y="14">OWNS THE MACHINE</text>
		<Node :x="1" :y="26" :w="198" :h="80" title="Says what it needs" sub="a model that can chat" />
		<Node :x="251" :y="26" :w="198" :h="80" title="Grants it" sub="this model, these files" />
		<Node :x="501" :y="26" :w="198" :h="80" title="Sets the ceiling" sub="and has the hardware" />
		<Arrow d="M100 106 V152" /><Arrow d="M350 106 V152" /><Arrow d="M600 106 V152" />
		<Node :x="1" :y="156" :w="698" :h="60" kind="hot" title="Boot" sub="everything the mind requires is filled, inside the limits, or it doesn't start" />
	</Diagram>
</template>
