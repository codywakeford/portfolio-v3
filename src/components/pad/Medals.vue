<script setup lang="ts">
import { computed } from 'vue'
import type { Game } from '../../game'
import { LINEAGES, lineage, rocket } from '../../game/rockets'
import Glyph from './Glyph.vue'

// The three families' endings, lit as they're reached, and what to do next: this family's, or, from the
// backyard, to find one.
const props = defineProps<{ game: Game }>()
const goals = LINEAGES.flatMap(l => l.goal ? [{ ...l.goal, color: l.color }] : [])
const has = (id: string) => props.game.state.goals.some(g => g === id)
const next = computed(() => {
	const mine = lineage(rocket(props.game.state.rocket).lineage).goal
	if (mine && !has(mine.id)) return mine.how
	if (goals.every(g => has(g.id))) return 'All three reached. The sky is yours'
	return mine ? 'Reached. The other families are open again' : 'Research a first real rocket'
})
</script>

<template>
	<div class="medals">
		<span v-for="g in goals" :key="g.id" class="medal" :class="{ got: has(g.id) }" :style="{ '--of': g.color }" :title="`${g.name}: ${g.how}`"><Glyph :of="g.id" class="icon" /></span>
		<p class="next">{{ next }}</p>
	</div>
</template>

<style scoped>
.medals { display: flex; align-items: center; gap: 6px; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--rule); }
.medal { display: grid; place-items: center; width: 28px; height: 30px; background: #1b2030; border: 2px solid #5d6578; }
.medal .icon { width: 16px; height: 18px; filter: grayscale(1) brightness(0.65); }
.medal.got { border-color: var(--of); }
.medal.got .icon { filter: none; }
.next { flex: 1; margin: 0 0 0 4px; font: 10px/1.35 var(--pixel); color: var(--ink-soft); }
</style>
