<script setup lang="ts">
import { computed } from 'vue'
import type { Game } from '../../game'
import { part } from '../../game/parts'
import { capacity } from '../../game/ship'
import { format } from './format'
import type { Figures } from '../../game/figures'
import type { Prediction } from '../../game/predict'

// The right panel's foot: what the ship adds up to and what it'll do, each stage's share of its Δv
// as a bar, and the launch button, or why it can't launch. While a part is held over a socket, or
// hovered, every figure shows what it would become. Its height never changes with what's hovered
// (a row a stage the research allows, a fixed header), so the drawer above it never moves under
// the pointer.
const props = defineProps<{ game: Game }>()
const emit = defineEmits<{ launch: [] }>()
const hangar = props.game.hangar
const flying = computed(() => props.game.phase.value !== 'pad')

type Pair = { figures: Figures, prediction: Prediction }
type Row = { label: string, get: (p: Pair) => number, show: (v: number) => string, better: 'up' | 'down' }

const ROWS: Row[] = [
	{ label: 'Mass', get: p => p.figures.mass, show: format.mass, better: 'down' },
	{ label: 'Thrust / weight', get: p => p.figures.twr, show: format.ratio, better: 'up' },
	{ label: 'Δv', get: p => p.figures.dv, show: format.speed, better: 'up' },
	{ label: 'Drag', get: p => p.figures.cd, show: v => `Cd ${v.toFixed(2)}`, better: 'down' },
	{ label: 'Turning', get: p => p.figures.turn, show: format.turn, better: 'up' },
	{ label: 'Launch rail', get: p => p.figures.rail, show: v => v > 0 ? format.height(v) : 'none', better: 'up' },
]
const PREDICT: Row[] = [
	{ label: 'Height', get: p => p.prediction.apogee, show: format.height, better: 'up' },
	{ label: 'Flight', get: p => p.prediction.flight, show: format.time, better: 'up' },
]

const rows = computed(() => [ROWS, PREDICT].map(group => group.map(row => {
	const now = row.get(hangar.now.value)
	const next = hangar.preview.value ? row.get(hangar.preview.value) : null
	const change = next === null || Math.abs(next - now) < 1e-9 ? 0 : Math.sign(next - now)
	const good = change === 0 ? null : (change > 0) === (row.better === 'up')
	return { label: row.label, now: row.show(now), next: next === null || change === 0 ? null : row.show(next), good: good }
})))

// each stage's Δv as a share of the most either ship has, now and as it would be
const legs = computed(() => {
	const now = hangar.now.value.figures.legs
	const next = hangar.preview.value?.figures.legs ?? null
	const most = Math.max(1, ...now, ...(next ?? []))
	const rows = Math.max(capacity(props.game.state.owned).stages, now.length, next?.length ?? 0)
	return Array.from({ length: rows }, (_, i) => ({
		now: (now[i] ?? 0) / most,
		next: next ? (next[i] ?? 0) / most : null,
		dv: next ? next[i] ?? 0 : now[i] ?? 0,
	}))
})

const inspected = computed(() => {
	const id = hangar.ui.held?.id ?? hangar.ui.inspect?.id
	return id ? part(id) : null
})
const refusal = computed(() => hangar.now.value.refusal)
</script>

<template>
	<section v-if="flying" class="panel glass">
		<p class="label">Flight</p>
		<dl class="keys">
			<dt><kbd>A</kbd><kbd>D</kbd></dt><dd>steer</dd>
			<dt><kbd>W</kbd><kbd>S</kbd></dt><dd>{{ hangar.now.value.figures.throttle ? 'throttle' : 'solids can\'t throttle' }}</dd>
			<dt><kbd>Esc</kbd></dt><dd>abandon</dd>
		</dl>
	</section>
	<section v-else class="panel glass" @click.stop>
		<div class="head">
			<template v-if="inspected">
				<p class="name">{{ inspected.name }}</p>
				<p class="note">{{ inspected.note }}</p>
			</template>
			<p v-else class="label">Your rocket</p>
		</div>

		<dl v-for="(group, i) in rows" :key="i" class="figures" :class="{ predict: i === 1 }">
			<template v-for="row in group" :key="row.label">
				<dt>{{ row.label }}</dt>
				<dd>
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
				<span class="dv">{{ format.speed(leg.dv) }}</span>
			</div>
		</div>

		<button class="launch" type="button" :class="{ refused: refusal }" :disabled="refusal !== null" @click="emit('launch')">
			<template v-if="refusal">{{ refusal.reason }}</template>
			<template v-else>Launch <kbd>Space</kbd></template>
		</button>
	</section>
</template>

<style scoped>
.panel { width: 272px; padding: 12px 14px; border-radius: var(--radius); }
.label { margin: 0; font: 10.5px var(--mono); letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-mute); }
.head { height: 50px; overflow: hidden; }
.name { margin: 0 0 2px; font-size: 14px; color: var(--ink); }
.note { margin: 0; font-size: 12px; line-height: 1.45; color: var(--ink-soft); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.figures { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 12px; margin: 10px 0 0; font: 11.5px var(--mono); }
.figures.predict { padding-top: 8px; border-top: 1px solid var(--rule); }
dt { color: var(--ink-mute); white-space: nowrap; }
dd { margin: 0; text-align: right; color: var(--ink); white-space: nowrap; }
.predict dd { color: var(--accent); }
.was { color: var(--ink-mute); text-decoration: line-through; margin-right: 6px; }
.good { color: #7fd18b; font-weight: 500; }
.bad { color: #e0806f; font-weight: 500; }
.legs { display: grid; gap: 5px; margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--rule); }
.leg { display: grid; grid-template-columns: 58px minmax(0, 1fr) 62px; gap: 8px; align-items: center; }
.leg .label { font-size: 9.5px; white-space: nowrap; }
.bar { position: relative; height: 6px; background: rgba(255, 255, 255, 0.06); border-radius: 1px; overflow: hidden; }
.bar i { position: absolute; left: 0; top: 0; bottom: 0; background: var(--accent); }
.bar i.next { opacity: 0.55; }
.bar i.next.good { background: #7fd18b; }
.bar i.next.bad { background: #e0806f; }
.dv { font: 10.5px var(--mono); color: var(--ink-soft); text-align: right; white-space: nowrap; }
.launch {
	width: 100%;
	margin-top: 12px;
	padding: 9px 0;
	font: 600 13px var(--mono);
	letter-spacing: 0.2em;
	text-transform: uppercase;
	color: var(--ink);
	background: var(--accent-lo);
	border: 1px solid var(--accent);
	border-radius: var(--radius);
	cursor: pointer;
}
.launch:hover:not(:disabled) { background: rgba(106, 169, 255, 0.28); }
.launch:disabled { color: var(--ink-mute); background: none; border-color: var(--rule); cursor: not-allowed; }
.launch.refused { height: 37px; font: 11px var(--mono); letter-spacing: 0; text-transform: none; color: #e8a04a; border-color: rgba(232, 160, 74, 0.5); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 8px; }
kbd { margin-left: 4px; padding: 1px 5px; font: 10px var(--mono); letter-spacing: 0; text-transform: none; color: var(--ink-soft); border: 1px solid var(--rule-strong); border-radius: 2px; }
.keys { display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; margin: 12px 0 0; font: 11.5px var(--mono); align-items: center; }
.keys dt { white-space: nowrap; }
.keys dt kbd { margin: 0 3px 0 0; }
.keys dd { margin: 0; color: var(--ink-soft); }
</style>
