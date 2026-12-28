<script setup lang="ts">
// A short clip in the writing, with its caption: silent, looping, playing only while it's on screen.
// Name it by its file in media/, without the extension (`video="terraverse-game-holdout-first-round"`).
// Click it to pause; its first frame shows until it plays, and instead of it where motion is turned down.
import { onMounted, onUnmounted, ref } from 'vue'

const props = defineProps<{ video: string, caption: string }>()

const el = ref<HTMLVideoElement | null>(null)
const paused = ref(false)
let watcher: IntersectionObserver | null = null

onMounted(() => {
	const video = el.value
	if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
	watcher = new IntersectionObserver(([entry]) => {
		if (entry.isIntersecting && !paused.value) video.play().catch(() => {})
		else video.pause()
	}, { threshold: 0.4 })
	watcher.observe(video)
})
onUnmounted(() => watcher?.disconnect())

function toggle() {
	const video = el.value
	if (!video) return
	paused.value = !video.paused
	if (paused.value) video.pause()
	else video.play().catch(() => {})
}
</script>

<template>
	<figure class="clip">
		<video
			ref="el"
			:src="`/videos/${props.video}.mp4`"
			:poster="`/videos/${props.video}.webp`"
			:aria-label="caption"
			muted
			loop
			playsinline
			preload="metadata"
			@click="toggle"
		/>
		<figcaption>{{ caption }}</figcaption>
	</figure>
</template>

<style scoped>
.clip { margin: 8px 0 28px; }
video {
	display: block;
	width: 100%;
	height: auto;
	border: 1px solid var(--rule);
	border-radius: var(--radius);
	background: #000;
	cursor: pointer;
}
figcaption { margin-top: 8px; font: 12px/1.5 var(--mono); color: var(--ink-mute); }
</style>
