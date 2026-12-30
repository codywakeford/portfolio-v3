<script setup lang="ts">
// How does a mind use hardware it cannot name?
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="252"
		caption="The mind asks for depth by what depth means. Which model answers, or whether one does, isn't its business."
		label="A mind declares that it can use depth, optionally. The interface fixes what depth means. The agent chooses what fills it: a model on this machine's GPU, a provider of its own, or nothing."
	>
		<Node :x="1" :y="94" :w="170" :h="64" title="The mind" sub="could use depth" />
		<Arrow d="M171 126 H245" />
		<Node :x="249" :y="86" :w="190" :h="80" kind="hot" title="depth, by meaning" sub="shape, units, no answer" />
		<text class="tag mid" x="344" y="190">the agent picks one</text>
		<Node :x="521" :y="6" :w="178" :h="60" title="A model" sub="on this machine" />
		<Node :x="521" :y="96" :w="178" :h="60" title="A provider" sub="the agent wrote" />
		<Node :x="521" :y="186" :w="178" :h="60" kind="soft" title="Nothing" sub="so it does without" />
		<Arrow d="M439 114 H480 V36 H517" /><Arrow d="M439 126 H517" /><Arrow d="M439 138 H480 V216 H517" />
	</Diagram>
</template>
