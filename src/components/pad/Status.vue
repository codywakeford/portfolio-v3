<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import type { Game } from '../../game'
import { format } from './format'
import Glyph from './Glyph.vue'

// The left panel on the pad: what you have. Coins and your best, then the rocket's fuel and hull as
// the HUD shows them in flight (Hud.vue), in the same pixel bars and icons.
const props = defineProps<{ game: Game }>()
// in bun dev only; the build drops it
const Grant = import.meta.env.DEV ? defineAsyncComponent(() => import('../../dev/Grant.vue')) : null
const f = computed(() => props.game.hangar.now.value.figures)
const total = computed(() => format.coins(props.game.state.coins))
const SEGMENTS = 12
</script>

<template>
	<section class="panel glass clear">
		<p class="coins" :class="{ long: total.length > 9 }"><Glyph of="coins" class="big" />{{ total }}</p>
		<p class="best"><Glyph of="best" class="small" />Best <b>{{ format.height(game.state.best) }}</b></p>

		<div class="gauge">
			<Glyph of="fuel" class="icon" />
			<div class="box"><i v-for="n in SEGMENTS" :key="n" class="fuel" /></div>
			<span class="value fuel">{{ format.mass(f.fuel) }}</span>
		</div>
		<div v-if="f.boosters" class="gauge">
			<Glyph of="boosters" class="icon" />
			<div class="box"><i v-for="n in SEGMENTS" :key="n" class="warm" /></div>
			<span class="value warm">{{ format.mass(f.boosters.fuel) }}</span>
		</div>
		<div class="gauge">
			<Glyph of="hull" class="icon" />
			<div class="box"><i v-for="n in f.health" :key="n" class="hull" /></div>
			<span class="value hull">{{ f.health }}</span>
		</div>
		<component :is="Grant" v-if="Grant" :game="game" />
	</section>
</template>

<style scoped>
.panel { width: 272px; padding: 14px 16px; border-radius: var(--radius); font-family: var(--pixel); }
p { margin: 0; }
.coins { display: flex; align-items: center; gap: 10px; font: 400 30px/1 var(--pixel); color: var(--coin); text-shadow: 3px 3px 0 #000; }
/* a total in the millions, small enough to stay in the panel */
.coins.long { font-size: 22px; text-shadow: 2px 2px 0 #000; }
.best { display: flex; align-items: center; gap: 6px; margin: 8px 0 14px; font-size: 11px; color: var(--ink-mute); }
.best b { font-weight: 400; color: var(--ink); }
.big { width: 24px; height: 27px; filter: drop-shadow(2px 2px 0 #000); }
.small { width: 12px; height: 13.5px; }
.gauge { display: grid; grid-template-columns: 18px minmax(0, 1fr) 64px; gap: 8px; align-items: center; margin-top: 8px; }
.icon { width: 16px; height: 18px; filter: drop-shadow(1px 1px 0 #000); }
.box { display: flex; gap: 2px; height: 16px; padding: 2px; background: #1b2030; border: 2px solid #c8cfdf; box-shadow: 2px 2px 0 rgba(0, 0, 0, 0.55), inset 0 0 0 1px #0c0f18; }
.box i { flex: 1 1 0; min-width: 0; max-width: 14px; }
i.fuel { background: #6aa9ff; box-shadow: inset 0 -2px 0 #3d7ad0; }
i.warm { background: #e8a04a; box-shadow: inset 0 -2px 0 #b06a22; }
i.hull { background: #4fbf6a; box-shadow: inset 0 -2px 0 #2f8a48; }
.value { font-size: 11px; text-align: right; white-space: nowrap; }
.value.fuel { color: #8fc0ff; }
.value.warm { color: #e8a04a; }
.value.hull { color: #7fd18b; }
</style>
