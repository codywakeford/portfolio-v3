<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import type { Game } from '../../game'
import { format } from './format'

// The left panel: what you have. Coins and your best, then the rocket's fuel and health; in flight,
// how high and fast it is, and the fuel going.
const props = defineProps<{ game: Game }>()
// in bun dev only; the build drops it
const Grant = import.meta.env.DEV ? defineAsyncComponent(() => import('../../dev/Grant.vue')) : null
const f = computed(() => props.game.hangar.now.value.figures)
// the stage burning: its fuel, as the left panel shows it
const stage = computed(() => f.value.stages[props.game.hud.stage] ?? null)
const flying = computed(() => props.game.phase.value !== 'pad')
</script>

<template>
	<section class="panel glass">
		<template v-if="flying">
			<p class="label">{{ game.hud.zone }}</p>
			<p class="coins">{{ format.height(game.hud.alt) }}</p>
			<p class="best">{{ format.speed(game.hud.speed) }} · best <b>{{ format.height(Math.max(game.state.best, game.hud.apogee)) }}</b></p>
		</template>
		<template v-else>
			<p class="label">Coins</p>
			<p class="coins">{{ format.coins(game.state.coins) }}</p>
			<p class="best">Best <b>{{ format.height(game.state.best) }}</b></p>
		</template>

		<div class="gauge">
			<template v-if="flying">
				<p class="row"><span class="label" :class="{ out: game.hud.dry > 0 }">{{ game.hud.dry > 0 ? 'Out of fuel' : f.stages.length > 1 ? `Stage ${game.hud.stage + 1}` : 'Fuel' }}</span><span>{{ format.mass((stage?.fuel ?? 0) * game.hud.fuel) }}</span></p>
				<div class="bar"><i :style="{ width: `${game.hud.fuel * 100}%` }" /></div>
			</template>
			<template v-else>
				<p class="row"><span class="label">Fuel</span><span>{{ format.mass(f.fuel) }}</span></p>
				<div class="bar"><i style="width: 100%" /></div>
			</template>
		</div>
		<div v-if="f.boosters && (!flying || game.hud.boost > 0)" class="gauge">
			<p class="row"><span class="label">Boosters</span><span>{{ format.mass(f.boosters.fuel * (flying ? game.hud.boost : 1)) }}</span></p>
			<div class="bar"><i class="warm" :style="{ width: `${(flying ? game.hud.boost : 1) * 100}%` }" /></div>
		</div>
		<div v-if="f.throttle" class="gauge">
			<p class="row"><span class="label">Throttle</span><span>{{ Math.round((flying ? game.hud.throttle : 1) * 100) }}%</span></p>
			<div class="bar"><i class="warm" :style="{ width: `${(flying ? game.hud.throttle : 1) * 100}%` }" /></div>
		</div>
		<p v-if="flying" class="row caught"><span class="label">Caught</span><span>+{{ game.hud.sky }}</span></p>
		<div class="gauge">
			<p class="row"><span class="label">Hull</span><span>{{ flying ? game.hud.hull : f.health }}</span></p>
			<div class="pips"><i v-for="n in f.health" :key="n" :class="{ lost: flying && n > game.hud.hull }" /></div>
		</div>
		<component :is="Grant" v-if="Grant" :game="game" />
	</section>
</template>

<style scoped>
.panel { width: 272px; padding: 14px 16px; border-radius: var(--radius); }
.label { margin: 0; font: 10.5px var(--mono); letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-mute); }
.coins { margin: 4px 0 0; font: 600 30px/1 var(--mono); color: var(--ink); letter-spacing: -0.02em; }
.best { margin: 6px 0 14px; font-size: 12px; color: var(--ink-soft); }
.best b { color: var(--ink); font-weight: 500; }
.gauge { margin-top: 10px; }
.row { display: flex; justify-content: space-between; margin: 0 0 5px; font: 11px var(--mono); color: var(--ink-soft); }
.bar { height: 6px; background: rgba(255, 255, 255, 0.06); border-radius: 1px; overflow: hidden; }
.bar i { display: block; height: 100%; background: var(--accent); }
.bar i.warm { background: #e8a04a; }
.caught { margin-top: 10px; }
.label.out { color: #e0806f; animation: blink 0.25s steps(2) infinite; }
@keyframes blink { 50% { opacity: 0.35; } }
.caught span:last-child { color: #f0c860; }
.pips { display: flex; gap: 3px; }
.pips i { width: 14px; height: 6px; background: #d6604d; border-radius: 1px; }
.pips i.lost { background: rgba(214, 96, 77, 0.18); }
</style>
