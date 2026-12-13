<script setup lang="ts">
import { computed } from 'vue'
import type { Game } from '../../game'
import { format } from './format'

// How the flight went, in the sky over the pad: how it ended (and what by, if the sky brought it
// down), the height, what it earned, and one button back.
const props = defineProps<{ game: Game }>()
const emit = defineEmits<{ back: [] }>()

const TITLE = { spent: 'Out of fuel', crashed: 'Crashed', stuck: 'Never left the pad' }
const r = computed(() => props.game.result.value)
</script>

<template>
	<section v-if="r" class="result glass" @click.stop>
		<p class="label" :class="r.kind">{{ r.by ? `Hit by ${r.by}` : TITLE[r.kind] }} <i>· {{ format.time(r.time) }}</i></p>
		<p class="height">{{ format.height(r.apogee) }} <b v-if="r.best">New best</b></p>
		<dl class="coins">
			<dt>Height</dt><dd>+{{ r.height }}</dd>
			<dt>Caught</dt><dd>+{{ r.sky }}</dd>
			<template v-if="r.kind === 'crashed'"><dt>In pieces</dt><dd class="lost">½</dd></template>
			<dt class="total">Banked</dt><dd class="total">{{ format.coins(r.total) }}</dd>
		</dl>
		<button class="back" type="button" @click="emit('back')">Back to the pad <kbd>Enter</kbd></button>
		<p class="hint">then <kbd>Space</kbd> to launch</p>
	</section>
</template>

<style scoped>
.result { position: fixed; left: 50%; top: 18vh; transform: translateX(-50%); width: 280px; padding: 18px 20px; border-radius: var(--radius); z-index: 5; text-align: center; }
.label { margin: 0; font: 11px var(--mono); letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-soft); }
.label.crashed { color: #e0806f; }
.label.spent { color: #e8a04a; }
.label i { font-style: normal; color: var(--ink-mute); }
.height { margin: 6px 0 12px; font: 600 38px/1 var(--mono); letter-spacing: -0.02em; color: var(--ink); }
.height b { display: block; margin-top: 6px; font: 500 11px var(--mono); letter-spacing: 0.14em; text-transform: uppercase; color: var(--accent); }
.coins { display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; margin: 0 0 16px; font: 12px var(--mono); text-align: left; }
dt { color: var(--ink-mute); }
dd { margin: 0; text-align: right; color: var(--ink); }
.lost { color: #e0806f; }
.total { padding-top: 6px; border-top: 1px solid var(--rule); color: var(--ink); font-weight: 600; }
.back { width: 100%; padding: 10px 0; font: 600 13px var(--mono); letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink); background: var(--accent-lo); border: 1px solid var(--accent); border-radius: var(--radius); cursor: pointer; }
.back:hover { background: rgba(106, 169, 255, 0.28); }
kbd { margin-left: 8px; padding: 1px 5px; font: 10px var(--mono); letter-spacing: 0; text-transform: none; color: var(--ink-soft); border: 1px solid var(--rule-strong); border-radius: 2px; }
.hint { margin: 8px 0 0; font: 11px var(--mono); color: var(--ink-mute); }
.hint kbd { margin: 0 2px; }
</style>
