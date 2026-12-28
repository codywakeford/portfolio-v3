<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Icon from './Icon.vue'
import Card from './Card.vue'
import { groups } from '../content'
import { site } from '../site'

// Who this is and how to reach him (the card), then the site's contents.
// On small screens it shrinks to the name and a menu; any navigation closes the menu.
const open = ref(false)
// links to the dev pages, only under bun dev: the build drops the list
const dev = import.meta.env.DEV ? [{ to: '/dev/assets', label: 'Assets' }] : []
const route = useRoute()
watch(() => route.path, () => { open.value = false })
</script>

<template>
	<aside class="sidebar" :class="{ open: open }">
		<header class="head">
			<Card class="card" />
			<button class="toggle hit" :aria-expanded="open" aria-label="Menu" @click="open = !open">
				<Icon :name="open ? 'close' : 'menu'" />
			</button>
		</header>

		<div class="menu">
			<nav class="nav">
				<RouterLink to="/" class="item hit">Overview</RouterLink>
				<section v-for="g in groups" v-show="g.pages.length" :key="g.group" class="group">
					<h2 class="eyebrow">{{ g.label }}</h2>
					<!-- a group's own page leads it, as its overview; the group's header already names it -->
					<RouterLink v-for="page in g.pages" :key="page.slug" :to="page.path" class="item hit">
						<span>{{ page.title === g.label ? 'Overview' : page.title }}</span>
						<span class="years">{{ page.years }}</span>
					</RouterLink>
				</section>
				<section v-if="dev.length" class="group">
					<h2 class="eyebrow">Dev</h2>
					<RouterLink v-for="d in dev" :key="d.to" :to="d.to" class="item hit">{{ d.label }}</RouterLink>
				</section>
			</nav>
		</div>
	</aside>
</template>

<style scoped>
.sidebar {
	position: sticky;
	top: 36px;
	/* taller than the window, it scrolls on its own; the side padding keeps the glass hovers unclipped */
	max-height: calc(100vh - 36px);
	overflow-y: auto;
	overscroll-behavior: contain;
	margin: 0 -12px;
	padding: 0 12px 36px;
	scrollbar-width: none;
}
.sidebar::-webkit-scrollbar { display: none; }

.head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.card { flex: 1; min-width: 0; }
.toggle { display: none; background: none; padding: 7px; margin-right: -8px; font-size: 19px; color: var(--ink); cursor: pointer; }

.nav { margin: 22px -10px 0; }
.group { margin-top: 30px; }
.group .eyebrow { margin: 0 10px 2px; font-size: 9.5px; }

.item {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 12px;
	padding: 3px 9px;
	margin: 1px 0;
	font-size: 14px;
	line-height: 1.5;
	color: var(--ink-soft);
	text-decoration: none;
	white-space: nowrap;
}
.years { font: 11px/1 var(--mono); color: var(--ink-mute); }
.item.router-link-exact-active .years { color: inherit; opacity: 0.65; }


@media (max-width: 900px) {
	.sidebar { position: sticky; top: 0; z-index: 10; margin: 0 -20px; padding: 14px 20px; background: rgba(5, 7, 11, 0.9); border-bottom: 1px solid var(--rule); }
	.toggle { display: flex; }
	.menu, .card :deep(.bio), .card :deep(.reach), .card :deep(.socials) { display: none; }
	.open .card :deep(.bio), .open .card :deep(.reach) { display: block; }
	.open .card :deep(.socials) { display: flex; }
	.head { align-items: center; }
	.open .menu { display: block; max-height: calc(100vh - 120px); overflow-y: auto; }
	.nav { margin-top: 20px; }
}
</style>
