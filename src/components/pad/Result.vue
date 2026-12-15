<script setup lang="ts">
import { computed } from 'vue'
import type { Game } from '../../game'
import { format } from './format'

// How the flight went, in the sky over the pad: how it ended (and what by, if the sky brought it
// down), the height, what it earned, and one button back; or, returned to the pad already (Esc), only
// how to go again, staying until the next launch or a tree opened. The site's glass, in the game's pixel face.
const props = defineProps<{ game: Game }>()
const emit = defineEmits<{ back: [] }>()

const TITLE = { spent: 'Out of fuel', crashed: 'Crashed', stuck: 'Never left the pad', returned: 'Returned', landed: 'Landed', home: 'Landed on the pad' }
// what bringing it down whole is worth, shown as the crash's half is
const BONUS: Partial<Record<keyof typeof TITLE, string>> = { landed: '×1.5', home: '×2' }
const r = computed(() => props.game.result.value)
</script>

<template>
	<section v-if="r" class="result glass" :class="{ docked: game.phase.value === 'pad' }" @click.stop>
		<p class="label" :class="r.kind">{{ r.by ? `Hit by ${r.by}` : TITLE[r.kind] }} <i>· {{ format.time(r.time) }}</i></p>
		<p class="height">{{ format.height(r.apogee) }} <b v-if="r.best">New best</b></p>
		<dl class="coins">
			<dt>Height</dt><dd>+{{ format.coins(r.height) }}</dd>
			<dt>Caught</dt><dd>+{{ format.coins(r.sky) }}</dd>
			<template v-if="r.kind === 'crashed'"><dt>In pieces</dt><dd class="lost">½</dd></template>
			<template v-if="BONUS[r.kind]"><dt>Brought back</dt><dd class="won">{{ BONUS[r.kind] }}</dd></template>
			<dt class="total">Banked</dt><dd class="total">{{ format.coins(r.total) }}</dd>
		</dl>
		<template v-if="game.phase.value === 'result'">
			<button class="back" type="button" @click="emit('back')">Back to the pad <kbd>Enter</kbd></button>
			<p class="hint">then <kbd>Space</kbd> to launch</p>
		</template>
		<p v-else class="hint"><kbd>Space</kbd> to launch again</p>
	</section>
</template>

<style scoped>
.result { position: fixed; left: 50%; top: 18vh; transform: translateX(-50%); width: 340px; padding: 18px 20px; border-radius: var(--radius); z-index: 5; text-align: center; font-family: var(--pixel); }
/* returned to the pad, it's part of the game, not the screen: it scrolls with the page, where it
   would be in the sky over the pad seen whole (the pad's box ends at the page's foot) */
.result.docked { position: absolute; top: calc(100% - 82vh); }
.label { margin: 0; font: 11px var(--pixel); letter-spacing: 0.06em; color: var(--ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.label.crashed { color: #e0806f; }
.label.spent { color: #e8a04a; }
.label i { font-style: normal; color: var(--ink-mute); }
.height { margin: 8px 0 12px; font: 400 38px/1 var(--pixel); color: var(--ink); }
.height b { display: block; margin-top: 8px; font: 400 11px var(--pixel); letter-spacing: 0.1em; color: var(--accent); }
.coins { display: grid; grid-template-columns: 1fr auto; gap: 5px 0; margin: 0 0 14px; font: 12px var(--pixel); text-align: left; }
dt { color: var(--ink-mute); }
dd { margin: 0; padding-left: 12px; text-align: right; color: var(--coin); }
.lost { color: #e0806f; }
.won { color: #8fe0a0; }
.total { padding-top: 6px; border-top: 1px solid var(--rule); color: var(--ink); }
dd.total { color: var(--coin); }
.back { width: 100%; padding: 10px 0; font: 13px var(--pixel); letter-spacing: 0.06em; color: var(--ink); background: var(--accent-lo); border: 1px solid var(--accent); border-radius: var(--radius); cursor: pointer; }
.back:hover { background: rgba(106, 169, 255, 0.28); }
kbd { margin-left: 8px; padding: 1px 5px; font: 10px var(--pixel); color: var(--ink-soft); border: 1px solid var(--rule-strong); border-radius: 2px; }
.hint { margin: 10px 0 0; font: 11px var(--pixel); color: var(--ink-mute); }
.hint kbd { margin: 0 2px; }
</style>
