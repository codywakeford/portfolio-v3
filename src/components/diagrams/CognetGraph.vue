<script setup lang="ts">
// Where does the order come from? From what each part says it reads and writes
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="150"
		caption="Blue: systems, in any language. Dark: beliefs. No system calls another, so nobody has to wire the order."
		label="A camera feeds a detect system written in Python, which writes the belief people. A track system in Rust reads it and writes target. A look system in TypeScript reads target and moves the neck."
	>
		<Node :x="1" :y="40" :w="80" kind="soft" title="camera" />
		<Node :x="104" :y="40" :w="80" kind="hot" title="detect" sub="Python" />
		<Node :x="207" :y="40" :w="80" title="people" />
		<Node :x="310" :y="40" :w="80" kind="hot" title="track" sub="Rust" />
		<Node :x="413" :y="40" :w="80" title="target" />
		<Node :x="516" :y="40" :w="80" kind="hot" title="look" sub="TypeScript" />
		<Node :x="619" :y="40" :w="80" kind="soft" title="neck" />
		<Arrow v-for="x in [81, 184, 287, 390, 493, 596]" :key="x" :d="`M${x} 66 h19`" />
		<text class="tag mid" x="195" y="122">writes</text><text class="tag mid" x="298" y="122">reads</text><text class="tag mid" x="401" y="122">writes</text><text class="tag mid" x="504" y="122">reads</text>
	</Diagram>
</template>
