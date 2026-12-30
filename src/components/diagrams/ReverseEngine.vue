<script setup lang="ts">
// Which way does a mind run? The opposite way to a game engine
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="214"
		caption="A game engine draws the picture from the world. A mind has to work the world out from the picture."
		label="A game engine starts with a known world, places a camera in it and renders a picture. A mind starts with what it senses and infers the world that must have produced it."
	>
		<text class="tag accent" x="0" y="14">A GAME ENGINE</text>
		<Node :x="1" :y="28" :w="178" title="The world" sub="known exactly" />
		<Node :x="261" :y="28" :w="178" title="A camera" sub="placed in it" />
		<Node :x="521" :y="28" :w="178" title="The picture" sub="worked out" />
		<Arrow d="M179 54 H257" /><Arrow d="M439 54 H517" />
		<text class="tag accent" x="0" y="134">A MIND</text>
		<Node :x="1" :y="148" :w="178" kind="hot" title="The world" sub="worked out" />
		<Node :x="261" :y="148" :w="178" title="A body" sub="placed in it" />
		<Node :x="521" :y="148" :w="178" title="What it senses" sub="all it's given" />
		<Arrow d="M521 174 H443" /><Arrow d="M261 174 H183" />
	</Diagram>
</template>
