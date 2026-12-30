<script setup lang="ts">
import { computed } from 'vue'
import { LENT, type Game } from '../../game'
import { rocket } from '../../game/rockets'
import { format } from './format'
import Glyph from './Glyph.vue'
import { GLYPHS } from './glyphs'
import { PREDICT, ROWS } from './rows'

// The right panel's foot: what the ship adds up to and what it'll do, how long each stage burns
// as a bar, and the launch button, or why it can't launch. While a rocket of the tree, or a part's
// upgrade, is hovered, every figure shows what it would become.
const props = defineProps<{ game: Game, bare?: boolean }>()
const emit = defineEmits<{ launch: [] }>()
const hangar = props.game.hangar

const rows = computed(() => [ROWS, PREDICT].map(group => group.map(row => {
	const now = row.get(hangar.now.value)
	const next = hangar.preview.value ? row.get(hangar.preview.value) : null
	const change = next === null || Math.abs(next - now) < 1e-9 ? 0 : Math.sign(next - now)
	const good = change === 0 ? null : (change > 0) === (row.better === 'up')
	return { label: row.label, glyph: row.glyph, colour: GLYPHS[row.glyph].colour, now: row.show(now), next: next === null || change === 0 ? null : row.show(next), good: good }
})))

// how long each stage burns, as a share of the longest either ship has, now and as it would be
const legs = computed(() => {
	const now = hangar.now.value.figures.legs
	const next = hangar.preview.value?.figures.legs ?? null
	const most = Math.max(1, ...now, ...(next ?? []))
	const rows = Math.max(now.length, next?.length ?? 0)
	return Array.from({ length: rows }, (_, i) => ({
		now: (now[i] ?? 0) / most,
		next: next ? (next[i] ?? 0) / most : null,
		lasts: next ? next[i] ?? 0 : now[i] ?? 0,
	}))
})

// the rocket on the pad, whatever's under the pointer: that has its own card, in the tree
const yours = computed(() => rocket(hangar.flying.value))
const lent = computed(() => hangar.loan.value !== null)
const refusal = computed(() => hangar.now.value.refusal)
</script>

<template>
	<section class="panel glass clear" :class="{ bare: bare }" @click.stop>
		<div class="head">
			<p class="name">{{ yours.name }}</p>
			<p class="note">{{ lent ? 'On loan: an easy sky and a hull that mends itself. Its earnings aren\'t kept.' : yours.note }}</p>
		</div>

		<dl v-for="(group, i) in rows" :key="i" class="figures" :class="{ predict: i === 1 }">
			<template v-for="row in group" :key="row.label">
				<dt><Glyph :of="row.glyph" class="icon" />{{ row.label }}</dt>
				<dd :style="{ '--of': row.colour }">
					<span :class="{ was: row.next }">{{ row.now }}</span>
					<b v-if="row.next" :class="row.good ? 'good' : 'bad'">{{ row.next }}</b>
				</dd>
			</template>
		</dl>

		<div v-if="legs.length > 1" class="legs">
			<div v-for="(leg, i) in legs" :key="i" class="leg">
				<span class="label">Stage {{ i + 1 }}</span>
				<div class="bar">
					<i :style="{ width: `${leg.now * 100}%` }" />
					<i v-if="leg.next !== null" class="next" :class="leg.next >= leg.now ? 'good' : 'bad'" :style="{ width: `${leg.next * 100}%` }" />
				</div>
				<span class="lasts">{{ format.time(leg.lasts) }}</span>
			</div>
		</div>

		<template v-if="!bare">
		<button class="launch" type="button" :class="{ refused: refusal }" :disabled="refusal !== null" @click="emit('launch')">
			<template v-if="refusal">{{ refusal.reason }}</template>
			<template v-else>Launch <kbd>Space</kbd></template>
		</button>
		<button v-if="lent" class="lend" type="button" @click="game.handBack()">Hand it back</button>
		<button v-else-if="!game.state.rockets.includes(LENT)" class="lend" :class="{ fresh: !game.state.borrowed }" type="button" @click="game.borrow()">{{ game.state.borrowed ? 'Borrow the Moonshot' : 'Two minutes? Fly the big one' }}</button>
		</template>
	</section>
</template>

<style scoped>
.panel { width: 272px; padding: 12px 14px; border-radius: var(--radius); font-family: var(--pixel); }
/* the figures alone, for a sheet that has its own buttons */
.panel.bare { width: auto; padding: 0; background: none; backdrop-filter: none; -webkit-backdrop-filter: none; border: 0; box-shadow: none; }
.bare .head { height: auto; }
.label { margin: 0; font: 10.5px var(--pixel); letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-mute); }
.head { height: 64px; overflow: hidden; }
.name { display: flex; justify-content: space-between; gap: 8px; margin: 0 0 4px; font: 13px var(--pixel); color: var(--ink); white-space: nowrap; }
.note { margin: 0; font: 12px var(--sans); line-height: 1.45; color: var(--ink-soft); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.figures { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 5px 12px; margin: 10px 0 0; font: 11px var(--pixel); }
.figures.predict { padding-top: 8px; border-top: 1px solid var(--rule); }
dt { display: flex; align-items: center; gap: 7px; color: var(--ink-mute); white-space: nowrap; }
.icon { width: 12px; height: 13.5px; filter: drop-shadow(1px 1px 0 #000); }
dd { margin: 0; text-align: right; color: color-mix(in srgb, var(--of) 62%, white); white-space: nowrap; }
.was { color: var(--ink-mute) !important; text-decoration: line-through; margin-right: 6px; }
.good { color: #7fd18b; font-weight: 400; }
.bad { color: #e0806f; font-weight: 400; }
.legs { display: grid; gap: 5px; margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--rule); }
.leg { display: grid; grid-template-columns: 58px minmax(0, 1fr) 62px; gap: 8px; align-items: center; }
.leg .label { font-size: 9.5px; white-space: nowrap; }
.bar { position: relative; height: 6px; background: rgba(255, 255, 255, 0.06); border-radius: 1px; overflow: hidden; }
.bar i { position: absolute; left: 0; top: 0; bottom: 0; background: var(--accent); }
.bar i.next { opacity: 0.55; }
.bar i.next.good { background: #7fd18b; }
.bar i.next.bad { background: #e0806f; }
.lasts { font: 10.5px var(--pixel); color: var(--ink-soft); text-align: right; white-space: nowrap; }
.launch {
	width: 100%;
	margin-top: 12px;
	padding: 10px 0;
	font: 13px var(--pixel);
	letter-spacing: 0.06em;
	color: var(--ink);
	background: var(--accent-lo);
	border: 1px solid var(--accent);
	border-radius: var(--radius);
	cursor: pointer;
}
/* the other way in, for someone who won't stay for the tree: under the launch, never over it */
.lend { width: 100%; margin-top: 8px; padding: 7px 0; font: 10.5px var(--pixel); color: var(--ink-soft); background: none; border: 1px solid var(--rule); border-radius: var(--radius); cursor: pointer; white-space: nowrap; }
.lend:hover { color: var(--ink); border-color: var(--coin); }
.lend.fresh { color: var(--coin); border-color: color-mix(in srgb, var(--coin) 55%, transparent); }
.launch:hover:not(:disabled) { background: rgba(106, 169, 255, 0.28); }
.launch:disabled { color: var(--ink-mute); background: none; border-color: var(--rule); cursor: not-allowed; }
.launch.refused { height: 39px; font: 11px var(--pixel); letter-spacing: 0; text-transform: none; color: #e8a04a; border-color: rgba(232, 160, 74, 0.5); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 8px; }
kbd { margin-left: 8px; padding: 1px 5px; font: 10px var(--pixel); letter-spacing: 0; text-transform: none; color: var(--ink-soft); border: 1px solid var(--rule-strong); border-radius: 2px; }
</style>
