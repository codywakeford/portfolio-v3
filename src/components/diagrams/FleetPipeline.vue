<script setup lang="ts">
// How can a finished run open exactly like a live one?
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="216"
		caption="Every view reads files, never the agent. A finished run is a file that has stopped growing."
		label="A running agent sends events to the daemon, which writes them to files on disk. A worker reads the files, puts every event in order and feeds the views. A finished run joins at the files."
	>
		<Node :x="1" :y="20" :w="110" title="Agent" sub="running" />
		<Arrow d="M111 46 H149" />
		<Node :x="153" :y="20" :w="110" title="Daemon" sub="numbers each" />
		<Arrow d="M263 46 H301" />
		<Node :x="305" :y="12" :w="120" :h="68" kind="hot" title="Files on disk" sub="log · senses" />
		<Arrow d="M425 46 H463" />
		<Node :x="467" :y="20" :w="100" title="Worker" sub="merges" />
		<Arrow d="M567 46 H595" />
		<Node :x="599" :y="20" :w="100" title="Views" sub="redraw" />
		<Node :x="290" :y="150" :w="150" kind="soft" title="Finished run" sub="last week's, say" />
		<Arrow d="M365 150 V84" />
		<text class="tag" x="378" y="122">starts here</text>
	</Diagram>
</template>
