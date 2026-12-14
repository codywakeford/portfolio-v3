<script setup lang="ts">
import type { Game } from '../game'

// Dev only: coins to try the tree before there are flights to earn them, everything the choices made
// so far allow (each part at the top of its levels), and a fresh save, to buy back up from nothing.
defineProps<{ game: Game }>()
</script>

<template>
	<p class="grant">
		<button type="button" @click="game.grant(100)">+100</button>
		<button type="button" @click="game.grant(10_000)">+10k</button>
		<button type="button" @click="game.grant(1_000_000)">+1M</button>
		<button type="button" @click="game.everything()">fill path</button>
		<button type="button" @click="game.reset()">reset</button>
		<i>dev</i>
	</p>
</template>

<style scoped>
.grant { display: flex; align-items: center; gap: 6px; margin: 14px 0 0; font: 11px var(--mono); }
button { font: inherit; color: var(--accent); background: none; border: 1px dashed var(--rule); border-radius: var(--radius); padding: 3px 8px; cursor: pointer; }
i { color: var(--ink-mute); font-style: normal; }
</style>
