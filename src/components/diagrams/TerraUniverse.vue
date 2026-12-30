<script setup lang="ts">
// What does it mean to make games in a universe? Different games, one engine under all of them
import Diagram from './Diagram.vue'
import Node from './Node.vue'
</script>

<template>
	<Diagram
		:width="700" :height="226"
		caption="Each game chooses its rules, mods and worlds. None of them has to build the universe."
		label="Four games side by side: Holdout, a zombies game; Delve, a dungeon crawler; Survival, which comes next; and yours. All of them sit on mods they can share, and the mods sit on the Terraverse engine, which supplies planets, matter, physics, movement and multiplayer."
	>
		<text class="tag accent" x="1" y="14">GAMES</text>
		<Node :x="1" :y="24" :w="166" title="Holdout" sub="rounds of zombies" />
		<Node :x="178" :y="24" :w="166" title="Delve" sub="bosses and magic" />
		<Node :x="355" :y="24" :w="166" kind="soft" title="Survival" sub="next" />
		<Node :x="532" :y="24" :w="166" kind="soft" title="Yours" sub="anything" />
		<Node :x="1" :y="92" :w="697" :h="48" title="Mods they can share" sub="arms · creatures · plants · tools · furniture · vehicles" />
		<Node :x="1" :y="156" :w="697" :h="62" kind="hot" title="The Terraverse engine" sub="planets · matter · physics · movement · multiplayer" />
	</Diagram>
</template>
