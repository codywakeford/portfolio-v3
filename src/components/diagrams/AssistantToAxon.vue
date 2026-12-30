<script setup lang="ts">
// How did one client's assistant turn into Axon?
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="128"
		caption="One line of work: each step kept the question and widened it."
		label="The client's assistant led to Hexi, a runtime for one agent. Hexi became Cognos, which ran several models together. Cognos became Cognet and Axon, an engine for minds and a runtime for the agents that have them."
	>
		<Node :x="1" :y="34" :w="148" :h="60" title="The assistant" sub="one client's helper" />
		<Node :x="184" :y="34" :w="148" :h="60" title="Hexi" sub="runs one agent" />
		<Node :x="367" :y="34" :w="148" :h="60" title="Cognos" sub="runs several models" />
		<Node :x="550" :y="1" :w="148" :h="56" kind="hot" title="Axon" sub="runs any agent" />
		<Node :x="550" :y="71" :w="148" :h="56" kind="hot" title="Cognet" sub="builds any mind" />
		<Arrow d="M149 64 H180" /><Arrow d="M332 64 H363" />
		<Arrow d="M515 64 H531 V29 H546" /><Arrow d="M515 64 H531 V99 H546" />
	</Diagram>
</template>
