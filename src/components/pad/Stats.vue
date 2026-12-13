<script setup lang="ts">
import { computed } from 'vue'
import type { Game } from '../../game'
import { part } from '../../game/parts'
import { format } from './format'
import type { Figures } from '../../game/rocket'
import type { Prediction } from '../../game/predict'

// The right panel: what the rocket adds up to, and what it'll do. Hovering a part in a tree shows
// what taking it would change, figure by figure.
const props = defineProps<{ game: Game }>()
const emit = defineEmits<{ launch: [] }>()
const flying = computed(() => props.game.phase.value !== 'pad')

type Pair = { figures: Figures, prediction: Prediction }
type Row = { label: string, get: (p: Pair) => number, show: (v: number) => string, better: 'up' | 'down' }

const ROWS: Row[] = [
	{ label: 'Mass', get: p => p.figures.dry + p.figures.fuel, show: format.mass, better: 'down' },
	{ label: 'Thrust', get: p => p.figures.thrust, show: format.force, better: 'up' },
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
	const now = row.get(props.game.now.value)
	const next = props.game.preview.value ? row.get(props.game.preview.value) : null
	const change = next === null || Math.abs(next - now) < 1e-9 ? 0 : Math.sign(next - now)
	const good = change === 0 ? null : (change > 0) === (row.better === 'up')
	return { label: row.label, now: row.show(now), next: next === null || change === 0 ? null : row.show(next), good: good }
})))

const hovered = computed(() => {
	const id = props.game.ui.preview
	return id ? { part: part(id), offer: props.game.offer(id) } : null
})
</script>

<template>
	<section v-if="flying" class="panel glass">
		<p class="label">Flight</p>
		<dl class="keys">
			<dt><kbd>A</kbd><kbd>D</kbd></dt><dd>steer</dd>
			<dt><kbd>W</kbd><kbd>S</kbd></dt><dd>{{ game.now.value.figures.throttle ? 'throttle' : 'solids can\'t throttle' }}</dd>
			<dt><kbd>Esc</kbd></dt><dd>abandon</dd>
		</dl>
	</section>
	<section v-else class="panel glass">
		<template v-if="hovered">
			<p class="label">{{ hovered.part.slot }}</p>
			<p class="name">{{ hovered.part.name }}</p>
			<p class="note">{{ hovered.part.note }}</p>
		</template>
		<p v-else class="label">Your rocket</p>

		<dl v-for="(group, i) in rows" :key="i" class="figures" :class="{ predict: i === 1 }">
			<template v-for="row in group" :key="row.label">
				<dt>{{ row.label }}</dt>
				<dd>
					<span :class="{ was: row.next }">{{ row.now }}</span>
					<b v-if="row.next" :class="row.good ? 'good' : 'bad'">{{ row.next }}</b>
				</dd>
			</template>
		</dl>

		<button class="launch" type="button" @click="emit('launch')">Launch <kbd>Space</kbd></button>
	</section>
</template>

<style scoped>
.panel { width: 248px; padding: 14px 16px; border-radius: var(--radius); }
.label { margin: 0; font: 10.5px var(--mono); letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-mute); }
.name { margin: 4px 0 2px; font-size: 15px; color: var(--ink); }
.note { margin: 0 0 4px; font-size: 12px; line-height: 1.45; color: var(--ink-soft); }
.figures { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 5px 12px; margin: 12px 0 0; font: 11.5px var(--mono); }
.figures.predict { padding-top: 10px; border-top: 1px solid var(--rule); }
dt { color: var(--ink-mute); white-space: nowrap; }
dd { margin: 0; text-align: right; color: var(--ink); white-space: nowrap; }
.predict dd { color: var(--accent); }
.was { color: var(--ink-mute); text-decoration: line-through; margin-right: 6px; }
.good { color: #7fd18b; font-weight: 500; }
.bad { color: #e0806f; font-weight: 500; }
.launch {
	width: 100%;
	margin-top: 14px;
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
.launch:hover { background: rgba(106, 169, 255, 0.28); }
kbd { margin-left: 4px; padding: 1px 5px; font: 10px var(--mono); letter-spacing: 0; text-transform: none; color: var(--ink-soft); border: 1px solid var(--rule-strong); border-radius: 2px; }
.keys { display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; margin: 12px 0 0; font: 11.5px var(--mono); align-items: center; }
.keys dt { white-space: nowrap; }
.keys dt kbd { margin: 0 3px 0 0; }
.keys dd { margin: 0; color: var(--ink-soft); }
</style>
