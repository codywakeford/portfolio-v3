<script setup lang="ts">
import { computed } from 'vue'
import type { Game } from '../../game'
import { LINEAGES } from '../../game/rockets'
import { format } from './format'
import Glyph from './Glyph.vue'

// How the flight went: how it ended (and what by, if the sky brought it down), the height, what it
// earned, and how to go again. It's up as soon as there's nothing left to fly: over a glide with the
// tanks dry (and away again if a fuel can's caught), over a wreck, and on the pad after a return, until
// the next launch or a tree opened. The site's glass, in the game's pixel face.
const props = defineProps<{ game: Game, touch: boolean }>()
const emit = defineEmits<{ again: [], home: [] }>()
const gliding = computed(() => props.game.phase.value === 'flight')

const TITLE = { spent: 'Out of fuel', crashed: 'Crashed', returned: 'Returned', landed: 'Landed', home: 'Back on the pad', moon: 'On the Moon' }
// what bringing it down whole is worth, shown as the crash's half is
const BONUS: Partial<Record<keyof typeof TITLE, string>> = { landed: '×1.5', home: '×2', moon: '×2' }
const reached = computed(() => LINEAGES.find(l => l.goal && l.goal.id === r.value?.goal)?.goal ?? null)
const r = computed(() => props.game.result.value)
</script>

<template>
	<section v-if="r" class="result glass clear" :class="{ docked: game.phase.value === 'pad' }" @click.stop>
		<p class="label" :class="r.kind">{{ r.by ? `Hit by ${r.by}` : TITLE[r.kind] }} <i>· {{ format.time(r.time) }}</i></p>
		<p class="height">{{ format.height(r.apogee) }} <b v-if="r.best">New best</b></p>
		<div v-if="reached" class="goal">
			<Glyph :of="reached.id" class="medal" />
			<p><b>{{ reached.name }}</b>You did what this rocket was for. The other families are open again.</p>
		</div>
		<dl class="coins">
			<dt>Height</dt><dd>+{{ format.coins(r.height) }}</dd>
			<dt>Caught</dt><dd>+{{ format.coins(r.sky) }}</dd>
			<template v-if="r.kind === 'crashed'"><dt>In pieces</dt><dd class="lost">½</dd></template>
			<template v-if="BONUS[r.kind]"><dt>{{ r.kind === 'moon' ? 'Got there' : 'Brought back' }}</dt><dd class="won">{{ BONUS[r.kind] }}</dd></template>
			<dt class="total">{{ r.lent ? 'Would have banked' : 'Banked' }}</dt><dd class="total">{{ format.coins(r.total) }}</dd>
		</dl>
		<p v-if="r.lent" class="hint">That one was borrowed. {{ game.state.rockets.length > 1 ? 'Yours is waiting on the pad.' : 'Yours is a barrel and a bucket: build up to it.' }}</p>
		<div v-if="touch && game.phase.value !== 'pad'" class="choose">
			<button type="button" class="again" @click="emit('again')">Launch again</button>
			<button type="button" @click="emit('home')">The pad</button>
		</div>
		<p v-else-if="!touch" class="hint"><kbd>Space</kbd> to launch again</p>
		<p v-if="gliding" class="hint quiet">or glide to a fuel can</p>
		<p v-if="!touch && game.phase.value !== 'pad'" class="hint quiet"><kbd>Enter</kbd> for the pad</p>
	</section>
</template>

<style scoped>
.result { position: fixed; left: 50%; top: 18vh; transform: translateX(-50%); width: min(340px, calc(100vw - 32px)); padding: 18px 20px; border-radius: var(--radius); z-index: 5; text-align: center; font-family: var(--pixel); }
/* returned to the pad, it's part of the game, not the screen: it scrolls with the page, where it
   would be in the sky over the pad seen whole (the pad's box ends at the page's foot) */
.result.docked { position: absolute; top: calc(100% - 82vh); }
.label { margin: 0; font: 11px var(--pixel); letter-spacing: 0.06em; color: var(--ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.label.crashed { color: #e0806f; }
.label.spent { color: #e8a04a; }
.label i { font-style: normal; color: var(--ink-mute); }
.height { margin: 8px 0 12px; font: 400 38px/1 var(--pixel); color: var(--ink); }
.height b { display: block; margin-top: 8px; font: 400 11px var(--pixel); letter-spacing: 0.1em; color: var(--accent); }
.goal { display: flex; align-items: center; gap: 12px; margin: 0 0 14px; padding: 10px 12px; text-align: left; border: 1px solid var(--coin); }
.goal p { margin: 0; font: 12px/1.4 var(--sans); color: var(--ink-soft); }
.goal b { display: block; font: 400 13px var(--pixel); color: var(--coin); }
.medal { width: 32px; height: 36px; }
.coins { display: grid; grid-template-columns: 1fr auto; gap: 5px 0; margin: 0 0 14px; font: 12px var(--pixel); text-align: left; }
dt { color: var(--ink-mute); }
dd { margin: 0; padding-left: 12px; text-align: right; color: var(--coin); }
.lost { color: #e0806f; }
.won { color: #8fe0a0; }
.total { padding-top: 6px; border-top: 1px solid var(--rule); color: var(--ink); }
dd.total { color: var(--coin); }
kbd { margin-left: 8px; padding: 1px 5px; font: 10px var(--pixel); color: var(--ink-soft); border: 1px solid var(--rule-strong); border-radius: 2px; }
.choose { display: grid; grid-template-columns: 1.6fr 1fr; gap: 8px; }
.choose button { height: 46px; font: 12px var(--pixel); color: var(--ink); background: rgba(8, 11, 18, 0.5); border: 1px solid var(--rule-strong); border-radius: var(--radius); touch-action: manipulation; }
.choose .again { background: rgba(47, 111, 214, 0.55); border-color: var(--accent); }
.hint { margin: 10px 0 0; font: 11px var(--pixel); color: var(--ink-mute); }
.hint.quiet { margin-top: 6px; opacity: 0.75; }
.hint kbd { margin: 0 2px; }
</style>
