<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import type { Game } from '../game'
import { site } from '../site'
import Pad from './pad/Pad.vue'
import { screen } from './pad/screen'

// The bottom of the page is the ground the rocket launches from. The world draws the land and the
// pad; this leaves the room for them and says where the ground line is on screen.
// pixels of ground below the line: on a phone the pad's bar is all of it, under the rocket
const depth = computed(() => screen.phone ? 186 : 168)

const game = inject<Game>('game')
if (!game) throw new Error('Ground: no game provided')
const el = ref<HTMLElement | null>(null)
defineExpose({
	line: () => el.value ? el.value.getBoundingClientRect().bottom - depth.value : null,
})
</script>

<template>
	<footer ref="el" class="ground">
		<Pad :depth="depth" />
		<div class="base glass clear" :class="{ away: game.phase.value !== 'pad' }">
			<p class="eyebrow hint"><b>Launch pad</b> <i>//</i> click the rocket to change it</p>
			<p class="eyebrow">© {{ new Date().getFullYear() }} {{ site.name }}</p>
		</div>
	</footer>
</template>

<style scoped>
.ground { position: relative; height: max(620px, 85vh); margin-top: 80px; }
.base {
	position: absolute;
	left: 50%;
	bottom: 24px;
	transform: translateX(-50%);
	display: flex;
	gap: 20px;
	padding: 8px 14px;
	border-radius: var(--radius);
	white-space: nowrap;
}
.base .eyebrow { margin: 0; font-size: 10.5px; color: var(--ink-soft); }
.base { pointer-events: none; transition: opacity 0.4s; }
.base.away { opacity: 0; }
/* a phone's bar takes the whole foot */
@media (max-width: 900px) {
	.base { display: none; }
}
</style>
