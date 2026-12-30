<script setup lang="ts">
// What are the pieces of Axon, and which one does what?
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="276"
		caption="You write the agent and pick its mind. Axon runs the two as one process, joined to a model and a body."
		label="An agent, which is a folder you write, and a mind, which is a package you pick, go into the Axon runtime. The runtime runs them as one process. It is joined to a model from any provider and to a body such as a chat, a simulator or a character in Terraverse. Fleet looks inside the running agent, and the registry is where agents and minds are shared."
	>
		<text class="tag accent" x="1" y="14">YOU BRING</text><text class="tag accent" x="251" y="14">AXON RUNS IT</text><text class="tag accent" x="501" y="14">IT MEETS</text>
		<Node :x="1" :y="26" :w="198" :h="64" title="An agent" sub="a folder you write" />
		<Node :x="1" :y="106" :w="198" :h="64" title="A mind" sub="a package you pick" />
		<Node :x="251" :y="26" :w="198" :h="144" kind="hot" title="The runtime" sub="one process, recorded" />
		<Node :x="501" :y="26" :w="198" :h="64" title="A model" sub="from any provider" />
		<Node :x="501" :y="106" :w="198" :h="64" title="A body" sub="a chat, or a character" />
		<Arrow d="M199 58 H247" /><Arrow d="M199 138 H247" />
		<Arrow both d="M453 58 H497" /><Arrow both d="M453 138 H497" />
		<Node :x="1" :y="212" :w="198" :h="56" kind="soft" title="The registry" sub="where they're shared" />
		<Node :x="251" :y="212" :w="198" :h="56" kind="soft" title="Fleet" sub="see what it's thinking" />
		<Arrow d="M100 212 V174" /><Arrow d="M350 212 V174" />
	</Diagram>
</template>
