<script setup lang="ts">
// Why does the mind believe this? Follow what was read
import Arrow from './Arrow.vue'
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="150"
		caption="Pick any belief and walk either way. Each link is something a run was seen to read."
		label="A sensor reading was read by a run of odometry, which wrote a pose. That pose was read by a run of map, which wrote the belief being asked about. Walking back answers why. Walking forward answers what it affected."
	>
		<text class="tag" x="1" y="24">← why?</text><text class="tag" x="620" y="24">so what? →</text>
		<Node :x="1" :y="44" :w="116" kind="soft" title="Sensor" sub="one reading" />
		<Node :x="147" :y="44" :w="116" title="odometry" sub="one run" />
		<Node :x="293" :y="44" :w="116" kind="hot" title="pose" sub="41st value" />
		<Node :x="439" :y="44" :w="116" title="map" sub="one run" />
		<Node :x="585" :y="44" :w="114" kind="hot" title="the map" sub="57th value" />
		<Arrow v-for="x in [117, 263, 409, 555]" :key="x" :d="`M${x} 70 h26`" />
		<text class="tag mid" x="130" y="124">read</text><text class="tag mid" x="278" y="124">wrote</text><text class="tag mid" x="424" y="124">read</text><text class="tag mid" x="570" y="124">wrote</text>
	</Diagram>
</template>
