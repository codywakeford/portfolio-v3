<script setup lang="ts">
// A picture full size, over the page. Arrows step through every picture on the page; Escape or a click
// outside the picture closes it.
import { onMounted, onUnmounted, watch } from 'vue'
import { close, open, position, step, url } from './shots'

function key(event: KeyboardEvent) {
	if (!open.value) return
	if (event.key === 'Escape') close()
	else if (event.key === 'ArrowRight') step(1)
	else if (event.key === 'ArrowLeft') step(-1)
	else return
	event.preventDefault()
}

onMounted(() => window.addEventListener('keydown', key))
onUnmounted(() => window.removeEventListener('keydown', key))

// the page behind holds still while a picture is open
watch(open, shot => { document.body.style.overflow = shot ? 'hidden' : '' })
</script>

<template>
	<Teleport to="body">
		<Transition name="fade">
			<div v-if="open" class="lightbox" role="dialog" aria-modal="true" :aria-label="open.caption" @click.self="close">
				<img :src="url(open.image, 2560)" :alt="open.alt" @click="step(1)">
				<p class="caption">
					<span>{{ open.caption }}</span>
					<span class="count">{{ position }}</span>
				</p>
				<button type="button" class="nav prev" aria-label="Previous picture" @click="step(-1)">←</button>
				<button type="button" class="nav next" aria-label="Next picture" @click="step(1)">→</button>
				<button type="button" class="nav shut" aria-label="Close" @click="close">✕</button>
			</div>
		</Transition>
	</Teleport>
</template>

<style scoped>
.lightbox {
	position: fixed;
	inset: 0;
	z-index: 50;
	display: grid;
	place-items: center;
	/* the column is the screen's, never the picture's own width, which would push it all off the side */
	grid-template-columns: minmax(0, 1fr);
	grid-template-rows: minmax(0, 1fr) auto;
	gap: 14px;
	padding: 48px 72px 28px;
	background: rgba(3, 5, 9, 0.9);
	-webkit-backdrop-filter: blur(6px);
	backdrop-filter: blur(6px);
}
img {
	max-width: 100%;
	max-height: calc(100vh - 140px);
	border-radius: var(--radius);
	border: 1px solid var(--rule);
	cursor: pointer;
}
.caption {
	margin: 0;
	display: flex;
	gap: 24px;
	font: 12px/1.5 var(--mono);
	color: var(--ink-soft);
}
.count { color: var(--ink-mute); }
.nav {
	position: absolute;
	background: none;
	border: none;
	color: var(--ink-mute);
	font: 20px var(--mono);
	padding: 12px;
	cursor: pointer;
}
.nav:hover { color: var(--ink); }
.prev { left: 16px; top: 50%; transform: translateY(-50%); }
.next { right: 16px; top: 50%; transform: translateY(-50%); }
.shut { right: 16px; top: 12px; font-size: 16px; }
.fade-enter-active, .fade-leave-active { transition: opacity 0.18s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
