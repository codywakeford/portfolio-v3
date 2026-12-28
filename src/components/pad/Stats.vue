<script setup lang="ts">
import { computed } from 'vue'
import type { Game } from '../../game'
import { part } from '../../game/parts'
import { rocket } from '../../game/rockets'
import { format } from './format'
import Glyph from './Glyph.vue'
import { GLYPHS, type GlyphId } from './glyphs'
import type { Figures } from '../../game/figures'
import type { Prediction } from '../../game/predict'

// The right panel's foot: what the ship adds up to and what it'll do, how long each stage burns
// as a bar, and the launch button, or why it can't launch. While a rocket of the tree, or a part's
// upgrade, is hovered, every figure shows what it would become. Its height never changes with what's hovered
// (a fixed header), so nothing above it moves under the pointer.
const props = defineProps<{ game: Game }>()
const emit = defineEmits<{ launch: [] }>()
const hangar = props.game.hangar
const flying = computed(() => props.game.phase.value !== 'pad')

type Pair = { figures: Figures, prediction: Prediction }
// glyph: its icon, whose colour its value is drawn in
type Row = { label: string, glyph: GlyphId, get: (p: Pair) => number, show: (v: number) => string, better: 'up' | 'down' }

const ROWS: Row[] = [
	{ label: 'Pace', glyph: 'dv', get: p => p.figures.pace, show: v => v.toFixed(1), better: 'up' },
	{ label: 'Burn', glyph: 'thrust', get: p => p.figures.burn, show: format.time, better: 'up' },
	{ label: 'Turning', glyph: 'turn', get: p => p.figures.turn, show: format.turn, better: 'up' },
	{ label: 'Hull', glyph: 'hull', get: p => p.figures.health, show: v => `${v}`, better: 'up' },
	{ label: 'Safe after a hit', glyph: 'time', get: p => p.figures.grace, show: format.time, better: 'up' },
	{ label: 'Mass', glyph: 'mass', get: p => p.figures.mass, show: format.mass, better: 'down' },
	{ label: 'Launch rail', glyph: 'rail', get: p => p.figures.rail, show: v => v > 0 ? format.height(v) : 'none', better: 'up' },
]
const PREDICT: Row[] = [
	{ label: 'Height', glyph: 'height', get: p => p.prediction.apogee, show: format.height, better: 'up' },
	{ label: 'Flight', glyph: 'time', get: p => p.prediction.flight, show: format.time, better: 'up' },
]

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

// what's under the pointer: a rocket of the tree, or a part of the pad rocket
const inspected = computed(() => {
	const look = hangar.ui.inspect
	if (!look) return null
	return look.kind === 'rocket' ? rocket(look.id) : part(look.id)
})
// nothing under it: the rocket on the pad
const yours = computed(() => rocket(props.game.state.rocket))
const refusal = computed(() => hangar.now.value.refusal)
// a part of yours under the pointer: whether it's on, and what the mouse does to it
const fitting = computed(() => {
	const look = hangar.ui.inspect
	if (!look || look.kind !== 'part' || !hangar.swappable(look.id)) return null
	const o = hangar.offer(look.id)
	return o.kind === 'upgrade' || o.kind === 'max' ? (o.on ? 'Fitted · right-click to take off' : 'Off · click to fit') : null
})
</script>

<template>
	<section class="panel glass clear" @click.stop>
		<div class="head">
			<template v-if="inspected">
				<p class="name">{{ inspected.name }}<i v-if="fitting" class="fitting">{{ fitting }}</i></p>
				<p class="note">{{ inspected.note }}</p>
			</template>
			<template v-else>
				<p class="name">{{ yours.name }}</p>
				<p class="note">{{ yours.note }}</p>
			</template>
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

		<button class="launch" type="button" :class="{ refused: refusal }" :disabled="refusal !== null" @click="emit('launch')">
			<template v-if="refusal">{{ refusal.reason }}</template>
			<template v-else>Launch <kbd>Space</kbd></template>
		</button>
	</section>
</template>

<style scoped>
.panel { width: 272px; padding: 12px 14px; border-radius: var(--radius); font-family: var(--pixel); }
.label { margin: 0; font: 10.5px var(--pixel); letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-mute); }
.head { height: 64px; overflow: hidden; }
.name { display: flex; justify-content: space-between; gap: 8px; margin: 0 0 4px; font: 13px var(--pixel); color: var(--ink); white-space: nowrap; }
.fitting { font: 9.5px var(--pixel); font-style: normal; color: var(--accent); align-self: center; overflow: hidden; text-overflow: ellipsis; }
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
.launch:hover:not(:disabled) { background: rgba(106, 169, 255, 0.28); }
.launch:disabled { color: var(--ink-mute); background: none; border-color: var(--rule); cursor: not-allowed; }
.launch.refused { height: 39px; font: 11px var(--pixel); letter-spacing: 0; text-transform: none; color: #e8a04a; border-color: rgba(232, 160, 74, 0.5); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 8px; }
kbd { margin-left: 8px; padding: 1px 5px; font: 10px var(--pixel); letter-spacing: 0; text-transform: none; color: var(--ink-soft); border: 1px solid var(--rule-strong); border-radius: 2px; }
</style>
