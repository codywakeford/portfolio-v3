<script setup lang="ts">
// Who this is, at the head of the sidebar and in the bar on small screens: a picture, the name and what he does
import { site } from '../site'
import { url } from './shots'

const avatar: string = site.avatar
const initials = `${site.first[0]}${site.last[0]}`
</script>

<template>
	<div class="who">
		<RouterLink to="/" class="avatar" :aria-label="site.name">
			<img v-if="avatar" :src="url(avatar, 800)" :alt="site.name">
			<span v-else aria-hidden="true">{{ initials }}</span>
		</RouterLink>
		<div class="name">
			<RouterLink to="/" class="mark">{{ site.name }}</RouterLink>
			<p class="status">{{ site.title }}</p>
		</div>
	</div>
</template>

<style scoped>
.who { display: flex; align-items: center; gap: 12px; }
/* as tall as the name and the line under it */
.avatar {
	flex: none;
	width: 40px;
	height: 40px;
	display: grid;
	place-items: center;
	border-radius: 50%;
	background: rgba(106, 169, 255, 0.06);
	overflow: hidden;
	text-decoration: none;
}
.avatar img { width: 100%; height: 100%; object-fit: cover; display: block; transform: scale(1.03); /* past the picture's own round edge */ }
.avatar span { font: 700 12px/1 'Silkscreen', var(--mono); letter-spacing: 0.04em; color: var(--accent); }
.name { min-width: 0; }
.mark { display: block; font-size: 19px; line-height: 1.2; font-weight: 580; letter-spacing: -0.02em; color: var(--ink); text-decoration: none; }
.status { margin: 5px 0 0; font: 11px/1 var(--mono); letter-spacing: 0.06em; color: var(--ink-soft); }
</style>
