<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import type { Game } from '../../game'
import { format } from './format'

// The left panel on the pad: what you have. Coins and your best, then the rocket's fuel and health.
// In flight the HUD takes over (Hud.vue).
const props = defineProps<{ game: Game }>()
// in bun dev only; the build drops it
const Grant = import.meta.env.DEV ? defineAsyncComponent(() => import('../../dev/Grant.vue')) : null
const f = computed(() => props.game.hangar.now.value.figures)
</script>

<template>
	<section class="panel glass">
		<p class="label">Coins</p>
		<p class="coins">{{ format.coins(game.state.coins) }}</p>
		<p class="best">Best <b>{{ format.height(game.state.best) }}</b></p>

		<div class="gauge">
			<p class="row"><span class="label">Fuel</span><span>{{ format.mass(f.fuel) }}</span></p>
			<div class="bar"><i style="width: 100%" /></div>
		</div>
		<div v-if="f.boosters" class="gauge">
			<p class="row"><span class="label">Boosters</span><span>{{ format.mass(f.boosters.fuel) }}</span></p>
			<div class="bar"><i class="warm" style="width: 100%" /></div>
		</div>
		<div class="gauge">
			<p class="row"><span class="label">Hull</span><span>{{ f.health }}</span></p>
			<div class="pips"><i v-for="n in f.health" :key="n" /></div>
		</div>
		<component :is="Grant" v-if="Grant" :game="game" />
	</section>
</template>

<style scoped>
.panel { width: 272px; padding: 14px 16px; border-radius: var(--radius); }
.label { margin: 0; font: 10.5px var(--mono); letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-mute); }
.coins { margin: 4px 0 0; font: 600 30px/1 var(--mono); color: var(--coin); letter-spacing: -0.02em; }
.best { margin: 6px 0 14px; font-size: 12px; color: var(--ink-soft); }
.best b { color: var(--ink); font-weight: 500; }
.gauge { margin-top: 10px; }
.row { display: flex; justify-content: space-between; margin: 0 0 5px; font: 11px var(--mono); color: var(--ink-soft); }
.bar { height: 6px; background: rgba(255, 255, 255, 0.06); border-radius: 1px; overflow: hidden; }
.bar i { display: block; height: 100%; background: var(--accent); }
.bar i.warm { background: #e8a04a; }
.pips { display: flex; gap: 3px; }
.pips i { width: 14px; height: 6px; background: #d6604d; border-radius: 1px; }
</style>
