<script setup lang="ts">
import { inject, ref } from 'vue'
import type { Game } from '../game'
import { site } from '../site'
import Pad from './pad/Pad.vue'

// The bottom of the page is the ground the rocket launches from. The world draws the land and the
// pad; this leaves the room for them and says where the ground line is on screen.
const DEPTH = 168  // pixels of ground below the line

const game = inject<Game>('game')
if (!game) throw new Error('Ground: no game provided')
const el = ref<HTMLElement | null>(null)
defineExpose({
	line: () => el.value ? el.value.getBoundingClientRect().bottom - DEPTH : null,
})
</script>

<template>
	<footer ref="el" class="ground">
		<Pad :depth="DEPTH" />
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
/* small screens have no pad to click; and one line that can't wrap is wider than a phone, which would
   stretch the whole page past the screen */
@media (max-width: 900px) {
	.hint { display: none; }
}
</style>
