<script setup lang="ts">
import type { Game } from '../game'

// Dev only: coins to try the trees before there's a flight to earn them.
defineProps<{ game: Game }>()
</script>

<template>
	<button class="grant" type="button" @click="game.grant(100)">+100 coins <i>dev</i></button>
</template>

<style scoped>
.grant { margin-top: 14px; font: 11px var(--mono); color: var(--accent); background: none; border: 1px dashed var(--rule); border-radius: var(--radius); padding: 3px 8px; cursor: pointer; }
.grant i { color: var(--ink-mute); font-style: normal; }
</style>
