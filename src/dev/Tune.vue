<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { Game } from '../game'
import { ROCKETS, rocket } from '../game/rockets'
import { FLOOR, margins } from '../game/balance'
import { levels, zone } from '../world/levels'

// Dev only: the game's feel and balance turned live, on the pad and in flight (game/tune.ts). The
// stats and the prediction follow at once; a flight reads the laws and the sky as it goes. What's
// turned is kept in the browser, and "copy" gives each number that differs from the defaults, a line
// each, to be written back.
const props = defineProps<{ game: Game }>()
const tune = props.game.tune
const KEY = 'launch.tune'

type Row = { label: string, min: number, max: number, step: number, get: () => number, set: (v: number) => void }
type Section = { id: string, title: string, rows: Row[], reset: () => void }

function row<K extends string>(obj: Record<K, number>, key: K, label: string, min: number, max: number, step: number): Row {
	return { label: label, min: min, max: max, step: step, get: () => obj[key], set: v => { obj[key] = v } }
}

const open = ref(false)
const showing = ref('laws')
// whose feel is turned: the rocket on the pad, unless another is picked
const picked = ref<string | null>(null)
const which = computed(() => picked.value ?? props.game.state.rocket)
// its thrust / weight as bought and with everything, under the live tuning, against the floor (game/balance.ts)
const margin = computed(() => margins(props.game.tune.now, which.value))

const sections = computed((): Section[] => {
	const laws = tune.now.laws
	const sky = tune.now.sky
	const feel = tune.feel(which.value)
	return [
		{
			id: 'laws', title: 'Laws', reset: () => tune.reset('laws'), rows: [
				row(laws, 'gravity', 'Gravity m/s²', 1, 25, 0.01),
				row(laws, 'air', 'Air at sea level kg/m³', 0, 3, 0.005),
				row(laws, 'thin', 'Air thins every m', 1000, 20000, 100),
				row(laws, 'lean', 'Finless topple °/s', 0, 60, 0.5),
				row(laws, 'steady', 'Finned topple °/s', 0, 30, 0.5),
				row(laws, 'gusts', 'Topple gusts', 0, 3, 0.05),
				row(laws, 'follow', 'Air turns finned path 1/s', 0, 8, 0.05),
				row(laws, 'slide', 'Air turns finless path 1/s', 0, 8, 0.05),
				row(laws.unstable, 'thrust', 'Finless keeps thrust ×', 0.1, 1, 0.01),
				row(laws.unstable, 'drag', 'Finless drag ×', 1, 4, 0.05),
				row(laws.dash, 'time', 'Dash takes s', 0.1, 1, 0.01),
				row(laws.dash, 'safe', 'Dash untouchable s', 0, 1, 0.01),
				row(laws.dash, 'reach', 'Dash reach ×', 0.2, 4, 0.05),
			],
		},
		{
			id: 'rocket', title: 'Rocket', reset: () => tune.reset(`rockets.${which.value}`), rows: [
				row(feel, 'thrust', 'Thrust ×', 0.1, 4, 0.01),
				row(feel, 'mass', 'Mass ×', 0.1, 4, 0.01),
				row(feel, 'turn', 'Turn rate ×', 0.1, 4, 0.01),
				row(feel, 'drag', 'Drag ×', 0.1, 4, 0.01),
				row(feel, 'lean', 'Topple ×', 0, 5, 0.05),
			],
		},
		{
			id: 'sky', title: 'Sky', reset: () => tune.reset('sky'), rows: [
				row(sky, 'speed', 'Flier speed ×', 0, 4, 0.05),
				row(sky, 'knock', 'Knock ×', 0, 10, 0.05),
				row(sky, 'coins', 'Coins ×', 0, 4, 0.05),
				row(sky, 'fuel', 'Fuel share', 0, 1, 0.01),
				...levels[0].zones.filter(z => z.density > 0).flatMap(z => {
					const b = sky.zones[z.id]
					if (!b) throw new Error(`Tune: no tuning for the band "${z.id}"`)
					return [
						row(b, 'density', `${z.name}: per 100 m`, 0, 5, 0.05),
						row(b, 'aimed', `${z.name}: aimed share`, 0, 0.4, 0.002),
					]
				}),
			],
		},
	]
})
const section = computed(() => {
	const s = sections.value.find(s => s.id === showing.value)
	if (!s) throw new Error(`Tune: no section "${showing.value}"`)
	return s
})
// the band the flight's in, so its rows can be found
const band = computed(() => zone(levels[0], props.game.hud.alt).name)
const changed = computed(() => tune.changes())
const copied = ref(false)

async function copy() {
	await navigator.clipboard.writeText(changed.value.join('\n'))
	copied.value = true
	setTimeout(() => { copied.value = false }, 1200)
}

function pick(e: Event) {
	if (!(e.target instanceof HTMLSelectElement)) throw new Error('Tune: a rocket picked from something that isn\'t a select')
	picked.value = e.target.value
}

function input(r: Row, e: Event) {
	if (!(e.target instanceof HTMLInputElement)) throw new Error('Tune: a slider that isn\'t an input')
	const v = Number(e.target.value)
	if (Number.isFinite(v)) r.set(v)
}

onMounted(() => {
	const kept = localStorage.getItem(KEY)
	if (kept !== null) {
		try {
			tune.restore(kept)
		}
		catch (error) {
			console.error(`Tune: the kept tuning couldn't be read (${String(error)}); starting from the defaults.`)
			localStorage.removeItem(KEY)
		}
	}
	watch(tune.now, now => localStorage.setItem(KEY, JSON.stringify(now)), { deep: true })
})
</script>

<template>
	<div class="tune" @click.stop @keydown.stop>
		<button type="button" class="toggle" @click="open = !open">tune{{ changed.length ? ` · ${changed.length}` : '' }}</button>
		<div v-if="open" class="panel">
			<nav>
				<button v-for="s in sections" :key="s.id" type="button" :class="{ on: s.id === showing }" @click="showing = s.id">{{ s.title }}</button>
			</nav>
			<label v-if="showing === 'rocket'" class="pick">
				<select :value="which" @change="pick">
					<option v-for="r in ROCKETS.filter(r => r.ship)" :key="r.id" :value="r.id">{{ r.name }}{{ r.id === game.state.rocket ? ' (pad)' : '' }}</option>
				</select>
			</label>
			<p v-if="showing === 'sky'" class="note">Flying through: {{ band }}</p>
			<div class="rows">
				<label v-for="r in section.rows" :key="r.label" class="row">
					<span>{{ r.label }}</span>
					<input type="range" :min="r.min" :max="r.max" :step="r.step" :value="r.get()" @input="input(r, $event)">
					<input type="number" :step="r.step" :value="r.get()" @change="input(r, $event)">
				</label>
			</div>
			<p class="actions">
				<button type="button" @click="section.reset()">reset {{ section.title.toLowerCase() }}</button>
				<button type="button" @click="tune.reset()">reset all</button>
				<button type="button" :disabled="!changed.length" @click="copy">{{ copied ? 'copied' : `copy ${changed.length} changes` }}</button>
			</p>
			<p v-if="showing === 'rocket'" class="note">{{ rocket(which).name }}, thrust / weight: <b :class="{ under: margin.bought < FLOOR.bought }">{{ margin.bought.toFixed(2) }}</b> as bought, <b :class="{ under: margin.loaded < FLOOR.loaded }">{{ margin.loaded.toFixed(2) }}</b> with everything (the floor: {{ FLOOR.bought }} and {{ FLOOR.loaded }}); {{ game.hangar.now.value.figures.twr.toFixed(2) }} on the pad now</p>
		</div>
	</div>
</template>

<style scoped>
.tune { position: fixed; left: 12px; top: 50%; transform: translateY(-50%); z-index: 20; font: 11px var(--mono); color: var(--ink-soft); pointer-events: auto; }
button, select, input[type=number] { font: inherit; color: var(--ink-soft); background: #05080e; border: 1px solid var(--rule-strong); border-radius: var(--radius); padding: 3px 7px; cursor: pointer; }
button:hover, button.on { color: var(--ink); border-color: var(--accent); }
button:disabled { opacity: 0.4; cursor: default; }
.toggle { border-style: dashed; color: var(--accent); }
.panel { margin-top: 6px; width: 500px; max-height: 70vh; overflow-y: auto; padding: 10px; background: rgba(5, 7, 11, 0.92); border: 1px solid var(--rule-strong); border-radius: var(--radius); }
nav { display: flex; gap: 4px; margin-bottom: 8px; }
.pick select { width: 100%; margin-bottom: 8px; }
.rows { display: grid; gap: 6px; }
.row { display: grid; grid-template-columns: 1fr 130px 70px; gap: 6px; align-items: center; }
.row span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.row input[type=range] { width: 100%; accent-color: var(--accent); }
.row input[type=number] { width: 100%; padding: 2px 4px; cursor: text; }
.actions { display: flex; gap: 4px; flex-wrap: wrap; margin: 10px 0 0; }
.note { margin: 6px 0; color: var(--ink-mute); }
.note b { font-weight: 400; color: var(--ink); }
.note b.under { color: #e0806f; }
</style>
