<script setup lang="ts">
// A picture or a live scene in the writing, with its caption. TEMP: an empty frame stands in until there's media.
defineProps<{ caption: string, src?: string, alt?: string }>()
</script>

<template>
	<figure class="figure">
		<img v-if="src" :src="src" :alt="alt ?? caption">
		<div v-else class="empty">figure</div>
		<figcaption>{{ caption }}</figcaption>
	</figure>
</template>

<style scoped>
.figure { margin: 8px 0 24px; }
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
