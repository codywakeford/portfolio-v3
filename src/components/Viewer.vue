<script setup lang="ts">
// A page's pictures and clips at the top: the chosen one large on the left, every one small in a column on
// the right that scrolls. Choosing in the column swaps the large one; clicking a large picture opens it full
// size, where the arrows step through every picture on the page. Every item is on show, nothing rotates.
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import type { Media } from '../content'
import { add, show, url, type Shot } from './shots'

const props = defineProps<{ items: Media[] }>()

const at = ref(0)
const item = computed(() => props.items[at.value])

// pictures join the page's list for the enlarged view, in this order, ahead of the writing's own
const shots = props.items.map(m => 'image' in m ? { image: m.image, caption: m.caption, alt: m.caption } satisfies Shot : null)
let leave: (() => void)[] = []
onMounted(() => { leave = shots.filter(s => s !== null).map(s => add(s)) })
onUnmounted(() => leave.forEach(l => l()))

// the chosen one is always in view in the column, whether chosen there or by the keys
const column = ref<HTMLElement | null>(null)
watch(at, i => nextTick(() => column.value?.children[i]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })))

const thumb = (m: Media) => 'image' in m ? url(m.image, 800) : `/videos/${m.video}.webp`

function open() {
	const shot = shots[at.value]
	if (shot) show(shot)
}

function key(event: KeyboardEvent) {
	if (event.key === 'ArrowDown' || event.key === 'ArrowRight') at.value = Math.min(at.value + 1, props.items.length - 1)
	else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') at.value = Math.max(at.value - 1, 0)
	else return
	event.preventDefault()
}
</script>

<template>
	<section class="viewer" :class="{ single: items.length === 1 }" aria-label="Pictures">
		<figure class="main">
			<div class="stage">
				<button v-if="'image' in item" type="button" class="frame" :title="item.caption" :aria-label="`Enlarge: ${item.caption}`" @click="open">
					<img
						:key="item.image"
						:src="url(item.image, 1600)"
						:srcset="`${url(item.image, 800)} 800w, ${url(item.image, 1600)} 1600w`"
						sizes="(max-width: 700px) 100vw, 600px"
						:alt="item.caption"
					>
				</button>
				<video
					v-else
					:key="item.video"
					class="frame"
					:src="`/videos/${item.video}.mp4`"
					:poster="`/videos/${item.video}.webp`"
					:aria-label="item.caption"
					muted
					loop
					playsinline
					autoplay
				/>
			</div>
		</figure>

		<ol v-if="items.length > 1" ref="column" class="column" @keydown="key">
			<li v-for="(m, i) in items" :key="i">
				<button type="button" class="pick" :class="{ on: i === at }" :title="m.caption" :aria-label="m.caption" :aria-current="i === at" @click="at = i">
					<img :src="thumb(m)" alt="" loading="lazy" decoding="async">
					<span v-if="'video' in m" class="play" aria-hidden="true">▶</span>
				</button>
			</li>
		</ol>
		<p class="caption">{{ item.caption }}</p>
	</section>
</template>

<style scoped>
.viewer {
	display: grid;
	/* the column's width is whatever makes four 16:9 thumbnails, 8px apart, exactly as tall as the 16:9
	   stage: with a 12px gap that works out to a fifth of the width, less 10.93px */
	grid-template-columns: minmax(0, 1fr) calc(20% - 10.93px);
	gap: 12px;
	margin: 28px 0 0;
}
.viewer.single { grid-template-columns: minmax(0, 1fr); }
.main { margin: 0; min-width: 0; }
/* one shape for every picture, so choosing another never moves the page */
.stage { aspect-ratio: 16 / 9; }
.frame {
	display: block;
	width: 100%;
	height: 100%;
	padding: 0;
	border: 1px solid var(--rule);
	border-radius: var(--radius);
	background: #000;
	overflow: hidden;
}
button.frame { cursor: zoom-in; transition: border-color 0.2s; }
button.frame:hover, button.frame:focus-visible { border-color: var(--rule-strong); }
.frame img, video.frame { width: 100%; height: 100%; object-fit: contain; display: block; }

/* the column is as tall as the stage and scrolls; its own height never sets the row's */
.column {
	list-style: none;
	margin: 0;
	padding: 0;
	display: flex;
	flex-direction: column;
	gap: 8px;
	overflow-y: auto;
	height: 0;
	min-height: 100%;
	/* it scrolls a whole thumbnail at a time, so four always sit in it exactly */
	scroll-snap-type: y mandatory;
	scrollbar-width: none;
}
.column::-webkit-scrollbar { display: none; }
.column li { scroll-snap-align: start; }
.pick {
	position: relative;
	display: block;
	width: 100%;
	aspect-ratio: 16 / 9;
	padding: 0;
	border: 1px solid var(--rule);
	border-radius: var(--radius);
	background: #000;
	overflow: hidden;
	cursor: pointer;
	opacity: 0.55;
	transition: opacity 0.15s, border-color 0.15s;
}
.pick img { width: 100%; height: 100%; object-fit: cover; display: block; }
.pick:hover, .pick:focus-visible { opacity: 0.85; }
.pick.on { opacity: 1; border-color: var(--accent); }
.play {
	position: absolute;
	right: 6px;
	bottom: 4px;
	font-size: 10px;
	color: var(--ink);
	text-shadow: 0 0 4px #000;
}

/* room for two lines, so choosing another never moves the page */
.caption { grid-column: 1 / -1; min-height: 3em; margin: 0; font: 12px/1.5 var(--mono); color: var(--ink-soft); }

@media (max-width: 640px) {
	.viewer { grid-template-columns: minmax(0, 1fr); }
	.caption { min-height: 4.5em; }
	.column { flex-direction: row; height: auto; min-height: 0; overflow-x: auto; overflow-y: hidden; scroll-snap-type: x mandatory; }
	.column li { flex: 0 0 120px; }
	button.frame { pointer-events: none; }
}
</style>
