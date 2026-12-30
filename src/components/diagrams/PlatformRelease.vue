<script setup lang="ts">
// What happens between a commit and a user?
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="176"
		caption="Every attempt leaves a receipt, including the ones that stop halfway."
		label="A release goes through five stages: a check that the commit is clean, a real local database and backend, the test gate, publishing, and verifying what was published. Each stage writes to a receipt."
	>
		<Node :x="1" :y="16" :w="120" title="Commit" sub="clean, on main" />
		<Node :x="145" :y="16" :w="120" title="Local stack" sub="real database" />
		<Node :x="289" :y="16" :w="120" kind="hot" title="Gate" sub="every check" />
		<Node :x="433" :y="16" :w="120" title="Publish" sub="can't be undone" />
		<Node :x="577" :y="16" :w="122" title="Verify" sub="what users get" />
		<Arrow v-for="x in [121, 265, 409, 553]" :key="x" :d="`M${x} 42 h20`" />
		<Arrow v-for="x in [61, 205, 349, 493, 638]" :key="x" :d="`M${x} 68 V116`" />
		<Node :x="1" :y="120" :w="698" :h="44" title="Receipt: commit, timings, result, and anything that was overridden" />
	</Diagram>
</template>
