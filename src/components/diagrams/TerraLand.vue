<script setup lang="ts">
// Why can your own game make the land the server is running?
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="214"
		caption="The same code makes the same land twice, so the server sends a short hash instead of the blocks."
		label="A world code goes to both the server and your game. Each makes the same block of land. The server sends a hash. If the hashes match nothing more is sent, and if they differ the server sends the block whole."
	>
		<Node :x="1" :y="80" :w="120" kind="hot" title="World code" sub="one short text" />
		<Arrow d="M61 80 V36 H187" /><Arrow d="M61 132 V176 H187" />
		<Node :x="191" :y="10" :w="170" title="The server" sub="makes this block" />
		<Node :x="191" :y="150" :w="170" title="Your game" sub="makes it too" />
		<Arrow d="M361 36 H520 V76" label="a hash" :at="[440, 27]" /><Arrow d="M361 176 H520 V136" />
		<Node :x="450" :y="80" :w="140" title="The same?" />
		<text class="sub" x="602" y="98">yes: done</text><text class="sub" x="602" y="118">no: send it</text>
	</Diagram>
</template>
