<script setup lang="ts">
// How can a mod run outside the engine and still see the world as it is?
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="206"
		caption="One step of the server. Inside the window, every read sees every write before it."
		label="On each step the engine tells the mods to run, then waits. While their handlers run, the engine answers each read and write in order. When the mods say they are done, the engine carries on."
	>
		<text class="tag accent" x="0" y="14">THE ENGINE</text>
		<Node :x="1" :y="24" :w="150" :h="42" title="steps the world" />
		<Node :x="155" :y="24" :w="340" :h="42" kind="soft" title="waits, and answers" />
		<Node :x="499" :y="24" :w="200" :h="42" title="carries on" />
		<Arrow d="M180 66 V136" label="step" :at="[202, 106]" /><Arrow d="M270 136 V70" label="read" :at="[292, 106]" /><Arrow d="M350 66 V136" label="value" :at="[375, 106]" /><Arrow d="M470 136 V70" label="done" :at="[446, 106]" />
		<Node :x="155" :y="140" :w="340" :h="42" kind="hot" title="the mods' handlers run" />
		<text class="tag accent" x="0" y="166">ANOTHER PROCESS</text>
	</Diagram>
</template>
