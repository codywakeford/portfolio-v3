<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Game } from '../../game'
import type { Call } from '../../game/flight/run'
import { format } from './format'

// What's said over a flight as it happens: a trick done, big and gone in a second; a new band of the
// sky, its name across the screen; the edge of space, slower and larger than either.
const props = defineProps<{ game: Game }>()
const LAST: Record<Call['kind'], number> = { trick: 1100, good: 1400, bad: 1400, band: 2600, space: 4600 }   // ms
const MOST = 3
const up = ref<Call[]>([])
let seen = 0
watch(() => props.game.hud.calls, calls => {
	if (calls.length < seen) seen = 0
	for (const c of calls.slice(seen)) {
		const big = c.kind === 'band' || c.kind === 'space'
		up.value = [...up.value.filter(o => big ? o.kind !== 'band' && o.kind !== 'space' : true), c].slice(-MOST)
		setTimeout(() => { up.value = up.value.filter(o => o !== c) }, LAST[c.kind])
	}
	seen = calls.length
})
const bands = computed(() => up.value.filter(c => c.kind === 'band' || c.kind === 'space'))
const tricks = computed(() => up.value.filter(c => c.kind !== 'band' && c.kind !== 'space'))
</script>

<template>
	<div class="calls" aria-live="polite">
		<p v-for="c in bands" :key="c.id" class="band" :class="c.kind"><i>Entering</i>{{ c.text }}<b v-if="c.coins">First time · +{{ format.coins(c.coins) }}</b></p>
		<div class="tricks">
			<p v-for="c in tricks" :key="c.id" class="trick" :class="c.kind">{{ c.text }}<b v-if="c.coins">+{{ c.coins }}</b></p>
		</div>
	</div>
</template>

<style scoped>
.calls { position: absolute; inset: 0; text-align: center; }
p { margin: 0; }
.band { position: absolute; top: 150px; left: 0; right: 0; font: 400 26px/1.2 var(--pixel); color: #f1ead8; text-shadow: 3px 3px 0 #000; animation: band 2.6s steps(26) both; }
.band.space { top: 170px; font-size: 40px; color: #a9d8ff; animation-duration: 4.6s; }
.band i { display: block; margin-bottom: 4px; font: 400 10px var(--pixel); letter-spacing: 0.2em; color: #c8cfdf; }
.band b { display: block; margin-top: 6px; font: 400 13px var(--pixel); color: var(--coin); }
.tricks { position: absolute; left: 50%; top: 50%; transform: translateX(-50%); display: grid; gap: 6px; margin-left: 170px; justify-items: start; }
.trick { font: 400 20px/1 var(--pixel); color: #fff2c4; text-shadow: 3px 3px 0 #000; white-space: nowrap; animation: trick 1.1s steps(14) both; }
.trick.good { color: #9ff0b8; }
.trick b { margin-left: 8px; font: 400 14px var(--pixel); color: var(--coin); }
@media (max-width: 900px) {
	.band { top: 150px; font-size: 19px; padding: 0 60px; }
	.band.space { top: 150px; font-size: 26px; }
	.tricks { margin-left: 0; top: 40%; justify-items: center; }
	.trick { font-size: 16px; }
}
@keyframes band { 0% { opacity: 0; letter-spacing: 0.3em; } 14%, 78% { opacity: 1; letter-spacing: 0.04em; } 100% { opacity: 0; } }
@keyframes trick { 0% { opacity: 0; transform: translateY(10px) scale(1.25); } 14%, 65% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateY(-14px); } }
@media (prefers-reduced-motion: reduce) { .band, .trick { animation: none; } }
</style>
