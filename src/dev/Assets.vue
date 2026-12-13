<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, reactive, ref, shallowRef, watch } from 'vue'
import { useHead } from '@unhead/vue'
import Tile from './Tile.vue'
import { Gallery } from './gallery'
import { fitArt, fromAltitude } from './paint'
import { catalogue, type Group } from '../world/art'
import { Scene } from '../world/scene'
import { Loop } from '../world/loop'
import { LOOK, SPECS, GLYPHS } from '../world/render'
import { levels, zone } from '../world/levels'

// Dev only: every piece of art, raw or in characters, and the sky from any altitude.
useHead({ title: 'Assets · dev' })

// the detail layer's cell, the one that decides how sharp the art looks
const CELLS = [{ w: 3, h: 5 }, { w: 4, h: 7 }, { w: 5, h: 9 }, { w: 6, h: 10 }]
const level = levels[0]
const mode = reactive({ raw: false, still: false, specs: structuredClone(SPECS), look: structuredClone(LOOK) })
const gallery = shallowRef<Gallery | null>(null)
provide('gallery', gallery)

// the altitude slider runs on a log scale, so the first kilometre gets as much travel as the last
const slider = ref(0)
const alt = computed(() => slider.value === 0 ? 0 : Math.round(10 ** (slider.value / 100 * Math.log10(500_000))))
const scene = Scene({ level: level })
const sky = fromAltitude(scene, () => alt.value)

const groups = computed(() => {
	const by = new Map<Group, typeof catalogue>()
	for (const art of catalogue) by.set(art.group, [...(by.get(art.group) ?? []), art])
	return [...by.entries()]
})
const painters = new Map(catalogue.map(art => [art.id, fitArt(art)]))

const loop = Loop({ tick: t => gallery.value?.draw(t) })
// what a frame of every tile costs to draw, refreshed twice a second
const cost = ref(0)
const costTimer = setInterval(() => { cost.value = loop.cost() }, 500)

async function boot() {
	const next = await Gallery(mode)
	gallery.value?.dispose()
	gallery.value = next
}
onMounted(async () => {
	await boot()
	loop.start()
})
watch(() => mode.specs.detail.cell, boot)
onBeforeUnmount(() => {
	clearInterval(costTimer)
	loop.stop()
	gallery.value?.dispose()
})

function km(m: number) {
	return m < 1000 ? `${m} m` : `${(m / 1000).toLocaleString(undefined, { maximumFractionDigits: 1 })} km`
}
</script>

<template>
	<div class="assets">
		<header class="header">
			<p class="eyebrow"><b>Dev</b> <i>//</i> not shipped</p>
			<h1 class="title">Assets</h1>
			<p class="summary">Every piece of art in the world, drawn from code, as the renderer sees it. Raw shows the scene before it becomes characters.</p>
		</header>

		<section class="controls">
			<label><input v-model="mode.raw" type="checkbox"> Raw</label>
			<label><input v-model="mode.still" type="checkbox"> Still</label>
			<label>Style
				<select v-model="mode.look.style">
					<option value="pixel">Pixel</option>
					<option value="ascii">ASCII</option>
				</select>
			</label>
			<template v-if="mode.look.style === 'pixel'">
				<label>Pixel
					<select v-model.number="mode.look.pixel">
						<option v-for="n in [2, 3, 4, 5, 6]" :key="n" :value="n">{{ n }} px</option>
					</select>
				</label>
				<label>Bands <input v-model.number="mode.look.levels" type="range" min="2" max="16" step="1"> <b class="value">{{ mode.look.levels.toFixed(0) }}</b></label>
				<label>Dither <input v-model.number="mode.look.dither" type="range" min="0" max="2" step="0.05"> <b class="value">{{ mode.look.dither.toFixed(2) }}</b></label>
				<label>Outline <input v-model.number="mode.look.outline" type="range" min="0" max="1" step="0.05"> <b class="value">{{ mode.look.outline.toFixed(2) }}</b></label>
			</template>
			<template v-else>
			<label>Detail cell
				<select v-model="mode.specs.detail.cell">
					<option v-for="c in CELLS" :key="c.w" :value="c">{{ c.w }}×{{ c.h }}</option>
				</select>
			</label>
			<label>Glow <input v-model.number="mode.look.glow" type="range" min="0" max="2" step="0.05"></label>
			<label>Floor <input v-model.number="mode.look.floor" type="range" min="0" max="0.5" step="0.01"></label>
			<label>Sharp <input v-model.number="mode.look.sharp" type="range" min="1" max="4" step="0.1"></label>
			<label>Density <input v-model.number="mode.look.density" type="range" min="0.2" max="1" step="0.05"></label>
			<label>Vary <input v-model.number="mode.look.vary" type="range" min="0" max="0.5" step="0.01"></label>
			<label>Mottle <input v-model.number="mode.look.mottle" type="range" min="0" max="1" step="0.05"></label>
			<code class="ramp">{{ GLYPHS }}</code>
			</template>
			<span class="cost">{{ cost.toFixed(1) }} ms</span>
		</section>

		<section class="section">
			<h2 class="eyebrow">The world</h2>
			<Tile name="From the ground up" :note="`${km(alt)} · ${zone(level, alt).name}`" :paint="sky" tall />
			<input v-model.number="slider" class="altitude" type="range" min="0" max="100" step="0.1">
		</section>

		<section v-for="[group, arts] in groups" :key="group" class="section">
			<h2 class="eyebrow">{{ group }}</h2>
			<div class="grid">
				<Tile v-for="art in arts" :key="art.id" :name="art.name" :note="art.note" :paint="painters.get(art.id)!" />
			</div>
		</section>
	</div>
</template>

<style scoped>
.assets { padding-bottom: 40px; }
.header { margin-bottom: 32px; }
.header .eyebrow { margin: 0 0 18px; }
.title { margin: 0; font-size: 44px; line-height: 1.05; font-weight: 560; letter-spacing: -0.03em; }
.summary { margin: 14px 0 0; color: var(--ink-soft); max-width: 40em; }

.controls {
	position: sticky;
	top: 12px;
	z-index: 5;
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 10px 20px;
	padding: 12px 16px;
	margin-bottom: 40px;
	border: 1px solid var(--rule);
	border-radius: var(--radius);
	background: rgba(5, 7, 11, 0.85);
	font: 12px var(--mono);
	color: var(--ink-soft);
}
.controls label { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
.controls select { background: transparent; color: var(--ink); border: 1px solid var(--rule); border-radius: 2px; font: inherit; }
.ramp { color: var(--ink-mute); letter-spacing: 0.1em; }
.cost { color: var(--accent); }
.value { font-weight: 400; color: var(--ink); min-width: 2.5em; }

.section { margin-bottom: 48px; }
.section > .eyebrow { margin: 0 0 14px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 20px; }
.altitude { width: 100%; margin-top: 12px; }
</style>
