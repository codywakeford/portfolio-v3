<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, onMounted, provide, reactive, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import type { Game } from '../game'
import { shipOf } from './fly'
import type { Art } from '../world/art'
import { useHead } from '@unhead/vue'
import Tile from './Tile.vue'
import { Gallery } from './gallery'
import { fitArt, fromAltitude } from './paint'
import { catalogue, type Build, type Group } from '../world/art'
import { PPM } from '../world/camera'
import { Scene } from '../world/scene'
import { Loop } from '../world/loop'
import { LOOK } from '../world/render'
import { THEME } from '../world/themes'
import Perf from './Perf.vue'
import { levels, zone } from '../world/levels'

// Dev only: every piece of art, raw or in characters, and the sky from any altitude.
useHead({ title: 'Assets · dev' })

const level = levels[0]
// the look is the game's own: turning a dial here changes the game behind the page too
const mode = reactive({ raw: false, still: false, look: LOOK })
const gallery = shallowRef<Gallery | null>(null)
provide('gallery', gallery)

// the altitude slider runs on a log scale, so the first kilometre gets as much travel as the last
const slider = ref(0)
const alt = computed(() => slider.value === 0 ? 0 : Math.round(10 ** (slider.value / 100 * Math.log10(500_000))))
const SHOWN: Build = (() => {
	const b = catalogue.find(a => a.id === 'rocket-two-step')?.build
	if (!b) throw new Error('Assets: no Two-step to show')
	return b
})()
const scene = Scene({ level: level, theme: THEME, play: { rocket: () => SHOWN, pad: () => 'tower', ppm: () => PPM, mark: () => null, flight: () => null, focus: () => null, best: () => 0, tick: () => {} } })
const sky = fromAltitude(scene, () => alt.value)

const groups = computed(() => {
	const by = new Map<Group, typeof catalogue>()
	for (const art of catalogue) by.set(art.group, [...(by.get(art.group) ?? []), art])
	return [...by.entries()]
})
const painters = new Map(catalogue.map(art => [art.id, fitArt(art)]))

// a rocket clicked goes on the pad, on the pad you have, and the page goes down to it
const game = inject<Game>('game')
if (!game) throw new Error('Assets: no game')
const router = useRouter()
const flyable = (art: Art) => art.build ? shipOf(art.build, game.hangar.now.value.ship.pad) : null
async function fly(art: Art) {
	const ship = flyable(art)
	if (!ship || !game) return
	if (game.phase.value !== 'pad') game.abandon()
	game.test(ship)
	await router.push('/')
	await nextTick()
	setTimeout(() => window.scrollTo(0, document.documentElement.scrollHeight), 150)
}
const note = (art: Art) => !art.build ? art.note : `${art.note ?? ''}${flyable(art) ? ' · click to fly it' : ' · art only: no parts yet'}`

const loop = Loop({ tick: t => gallery.value?.draw(t), moved: () => false })


onMounted(() => {
	gallery.value = Gallery(mode)
	loop.start()
})
onBeforeUnmount(() => {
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
			<p class="summary">Every piece of art in the world, drawn from code, as pixel art. Raw shows it as drawn, before it becomes pixel art.</p>
		</header>

		<section class="controls">
			<label><input v-model="mode.raw" type="checkbox"> Raw</label>
			<label><input v-model="mode.still" type="checkbox"> Still</label>
			<label>Pixel
				<select v-model.number="mode.look.pixel">
					<option v-for="n in [2, 3, 4, 5, 6]" :key="n" :value="n">{{ n }} px</option>
				</select>
			</label>
			<label>Bands <input v-model.number="mode.look.levels" type="range" min="2" max="16" step="1"> <b class="value">{{ mode.look.levels.toFixed(0) }}</b></label>
			<label>Dither <input v-model.number="mode.look.dither" type="range" min="0" max="2" step="0.05"> <b class="value">{{ mode.look.dither.toFixed(2) }}</b></label>
			<label>Outline <input v-model.number="mode.look.outline" type="range" min="0" max="1" step="0.05"> <b class="value">{{ mode.look.outline.toFixed(2) }}</b></label>
			<Perf v-if="gallery" :loop="loop" :renderer="gallery.renderer" />
		</section>

		<section class="section">
			<h2 class="eyebrow">The world</h2>
			<Tile name="From the ground up" :note="`${km(alt)} · ${zone(level, alt).name}`" :paint="sky" tall />
			<input v-model.number="slider" class="altitude" type="range" min="0" max="100" step="0.1">
		</section>

		<section v-for="[group, arts] in groups" :key="group" class="section">
			<h2 class="eyebrow">{{ group }}</h2>
			<div class="grid">
				<div v-for="art in arts" :key="art.id" :class="{ fly: flyable(art) }" @click="fly(art)">
					<Tile :name="art.name" :note="note(art)" :paint="painters.get(art.id)!" />
				</div>
			</div>
		</section>
	</div>
</template>

<style scoped>
.assets { padding-bottom: 40px; }
.fly { cursor: pointer; }
.grid > div { min-width: 0; }
.fly:hover :deep(canvas) { border-color: var(--accent); }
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
.cost { color: var(--accent); }
.value { font-weight: 400; color: var(--ink); min-width: 2.5em; }

.section { margin-bottom: 48px; }
.section > .eyebrow { margin: 0 0 14px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 20px; }
.altitude { width: 100%; margin-top: 12px; }
</style>
