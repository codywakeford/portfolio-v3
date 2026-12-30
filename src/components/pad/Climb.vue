<script setup lang="ts">
import { computed } from 'vue'
import type { Game } from '../../game'
import { levels } from '../../world/levels'
import { squeeze } from '../../world/squeeze'
import { lineage, rocket } from '../../game/rockets'
import Glyph from './Glyph.vue'

// The way up at the right edge: a mark for each band of the sky, the best line, and where the rocket is
// between the pad and what it's flying for: the Moon for a Stack, the edge of space for the rest.
const props = defineProps<{ game: Game }>()
const level = levels[0]
const moon = computed(() => lineage(rocket(props.game.hangar.flying.value).lineage).goal?.id === 'moon')
const top = computed(() => squeeze.view(moon.value ? level.destination.alt : 100_000))
const share = (alt: number) => Math.min(1, squeeze.view(alt) / top.value) * 100
const marks = computed(() => level.zones.filter(z => z.from > 0 && squeeze.view(z.from) < top.value * 0.99).map(z => ({ id: z.id, at: share(z.from), past: props.game.hud.apogee >= z.from })))
const best = computed(() => props.game.state.best)
</script>

<template>
	<div class="climb">
		<Glyph :of="moon ? 'moon' : 'space'" class="goal" />
		<div class="track">
			<i class="done" :style="{ height: `${share(game.hud.alt)}%` }" />
			<i v-for="m in marks" :key="m.id" class="mark" :class="{ past: m.past }" :style="{ bottom: `${m.at}%` }" />
			<i v-if="best > 0 && !game.hangar.loan.value" class="best" :style="{ bottom: `${share(best)}%` }" />
			<i class="here" :style="{ bottom: `${share(game.hud.alt)}%` }" />
		</div>
	</div>
</template>

<style scoped>
.climb { position: absolute; right: 52px; top: 50%; transform: translateY(-50%); display: grid; justify-items: center; gap: 8px; }
.goal { width: 24px; height: 27px; filter: drop-shadow(2px 2px 0 #000); }
.track { position: relative; width: 6px; height: 38vh; background: #1b2030; border: 2px solid #c8cfdf; box-sizing: content-box; box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.55); }
.track i { position: absolute; display: block; }
.done { left: 0; right: 0; bottom: 0; background: #6aa9ff; }
.mark { left: -6px; width: 4px; height: 2px; background: #8a93a8; }
.mark.past { background: #f1ead8; }
.best { left: -8px; right: -8px; height: 2px; background: #f5c84a; }
.here { left: -5px; width: 16px; height: 6px; margin-bottom: -3px; background: #fff; box-shadow: 2px 2px 0 rgba(0, 0, 0, 0.6); }
@media (max-width: 900px) {
	.climb { right: calc(18px + env(safe-area-inset-right)); top: calc(112px + env(safe-area-inset-top)); transform: none; }
	.goal { width: 16px; height: 18px; }
	.track { height: 22vh; width: 4px; }
}
</style>
