<script setup lang="ts">
// A picture in the writing, with its caption. Click it to see it full size. Name the picture by its file
// in media/, without the extension (`image="terraverse-launcher-hero"`), or a clip the same way with
// `video`, which plays silently in place; with neither an empty frame
// stands in, so a page can mark where a picture is still to come. `narrow` is for a small original.
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { add, show, url, type Shot } from './shots'

const props = defineProps<{ caption: string, image?: string, video?: string, alt?: string, narrow?: boolean }>()

const shot = computed<Shot | null>(() => props.image
	? { image: props.image, caption: props.caption, alt: props.alt ?? props.caption }
	: null)

let leave = () => {}
onMounted(() => { if (shot.value) leave = add(shot.value) })
onUnmounted(() => leave())

// a clip loads and plays only while it's on screen, so a page can hold several
const clip = ref<HTMLVideoElement | null>(null)
let seen: IntersectionObserver | null = null
onMounted(() => {
	if (!clip.value) return
	seen = new IntersectionObserver(([entry]) => {
		// a browser may refuse to play; its poster stays up
		if (entry.isIntersecting) clip.value?.play().catch(() => {})
		else clip.value?.pause()
	}, { threshold: 0.2 })
	seen.observe(clip.value)
})
onUnmounted(() => seen?.disconnect())
</script>

<template>
	<figure class="figure" :class="{ narrow }">
		<button v-if="shot" type="button" class="frame" :aria-label="`Enlarge: ${caption}`" @click="show(shot)">
			<img
				:src="url(shot.image, 1600)"
				:srcset="`${url(shot.image, 800)} 800w, ${url(shot.image, 1600)} 1600w`"
				sizes="(max-width: 700px) 100vw, 700px"
				:alt="shot.alt"
				loading="lazy"
				decoding="async"
			>
		</button>
		<video
			v-else-if="video"
			ref="clip"
			class="frame clip"
			:src="`/videos/${video}.mp4`"
			:poster="`/videos/${video}.webp`"
			:aria-label="caption"
			muted
			loop
			playsinline
			preload="none"
		/>
		<div v-else class="empty">figure</div>
		<figcaption>{{ caption }}</figcaption>
	</figure>
</template>

<style scoped>
.figure { margin: 8px 0 28px; }
.narrow { max-width: 480px; }
.frame {
	display: block;
	width: 100%;
	padding: 0;
	border: 1px solid var(--rule);
	border-radius: var(--radius);
	background: none;
	overflow: hidden;
	cursor: zoom-in;
	transition: border-color 0.2s;
}
.clip { height: auto; cursor: default; }
button.frame:hover, button.frame:focus-visible { border-color: var(--rule-strong); }
.frame img { display: block; width: 100%; height: auto; }
@media (max-width: 640px) {
	.frame { pointer-events: none; }
}
.empty {
	aspect-ratio: 16 / 9;
	border: 1px dashed var(--glass-edge);
	border-radius: var(--radius);
	display: grid;
	place-items: center;
	font: 11px var(--mono);
	letter-spacing: 0.14em;
	text-transform: uppercase;
	color: var(--ink-mute);
	background: repeating-linear-gradient(135deg, transparent 0 10px, rgba(255, 255, 255, 0.015) 10px 20px);
}
figcaption { margin-top: 8px; font: 12px/1.5 var(--mono); color: var(--ink-mute); }
</style>
