<script setup lang="ts">
// How does a mind get a body, in the world you are playing?
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="226"
		caption="The agent joins as a player does. You can meet it in the game and talk to it from a terminal."
		label="A mind asks the Axon daemon for a body. The daemon asks terra, Terraverse's command-line tool, which starts a game client with no window. That client joins the world server as a player, like your own game does. Senses and commands then flow between mind and body."
	>
		<Node :x="1" :y="14" :w="120" title="Mind" sub="in its agent" />
		<Arrow d="M121 40 H187" label="a body?" :at="[153, 30]" />
		<Node :x="191" :y="14" :w="120" title="Axon" sub="the daemon" />
		<Arrow d="M311 40 H365" />
		<Node :x="369" :y="14" :w="120" title="terra" sub="runs worlds" />
		<Arrow d="M429 66 V146" label="starts" :at="[456, 110]" />
		<Node :x="359" :y="150" :w="140" :h="60" kind="hot" title="A body" sub="game, no window" />
		<Arrow both d="M61 70 V180 H355" label="senses in · commands out" :at="[208, 170]" />
		<Arrow both d="M503 180 H575" />
		<Node :x="579" :y="150" :w="120" :h="60" title="The world" sub="its server" />
		<Node :x="579" :y="14" :w="120" title="You" sub="playing" />
		<Arrow both d="M639 70 V146" />
	</Diagram>
</template>
