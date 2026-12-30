<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Icon from './Icon.vue'
import Card from './Card.vue'
import Contact from './Contact.vue'
import { groups } from '../content'
import { site } from '../site'

// Who this is and how to reach him, then the site's contents. On small screens it's a bar with the name and
// a button that never moves, and the rest is a menu that fills the screen under it while the page holds still.
// Following a link, Escape, or the window growing past the bar closes it.
const open = ref(false)
const button = ref<HTMLButtonElement | null>(null)
// links to the dev pages, only under bun dev: the build drops the list
const dev = import.meta.env.DEV ? [{ to: '/dev/assets', label: 'Assets' }] : []
const route = useRoute()
watch(() => route.path, () => { open.value = false })
watch(open, on => { document.body.style.overflow = on ? 'hidden' : '' })

function key(event: KeyboardEvent) {
	if (event.key !== 'Escape' || !open.value) return
	open.value = false
	button.value?.focus()
}
const grown = () => { open.value = false }
let wide: MediaQueryList | null = null
onMounted(() => {
	window.addEventListener('keydown', key)
	wide = window.matchMedia('(min-width: 901px)')
	wide.addEventListener('change', grown)
})
onUnmounted(() => {
	window.removeEventListener('keydown', key)
	wide?.removeEventListener('change', grown)
	document.body.style.overflow = ''
})
</script>

<template>
	<aside class="sidebar" :class="{ open: open }">
		<header class="head">
			<Card class="card" />
			<button ref="button" type="button" class="toggle" :aria-expanded="open" aria-controls="menu" :aria-label="open ? 'Close menu' : 'Menu'" @click="open = !open">
				<Icon :name="open ? 'close' : 'menu'" />
			</button>
		</header>

		<div id="menu" class="menu">
			<Contact class="contact" />
			<!-- the page you're on is a link too: following it only closes the menu -->
			<nav class="nav" aria-label="Pages" @click="open = false">
				<RouterLink to="/" class="item hit">Overview</RouterLink>
				<RouterLink to="/cv" class="item hit">CV</RouterLink>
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
	padding: 2px 9px;
	/* wider apart than their borders, so a lit row and a hovered one never touch */
	margin: 4px 0;
	font-size: 14px;
	line-height: 1.5;
	color: var(--ink-soft);
	text-decoration: none;
	white-space: nowrap;
}
.years { font: 11px/1 var(--mono); color: var(--ink-mute); }
.item.router-link-exact-active .years { color: inherit; opacity: 0.65; }

@media (max-width: 900px) {
	.sidebar {
		/* held to the window itself, whatever the page around it does */
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 10;
		max-height: none;
		/* nothing in it may be clipped: the menu hangs below */
		overflow: visible;
		margin: 0;
		padding: 0 20px;
		background: var(--night);
		border-bottom: 1px solid var(--rule);
	}
	.head { align-items: center; height: var(--bar); }
	.toggle {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		/* its mark, not its edge, lines up with the page's right side */
		margin-right: -12px;
		padding: 0;
		border: none;
		font-size: 20px;
		-webkit-tap-highlight-color: transparent;
	}

	.menu {
		position: absolute;
		top: calc(100% + 1px);
		left: 0;
		right: 0;
		height: calc(100vh - var(--bar) - 1px);
		height: calc(100dvh - var(--bar) - 1px);
		display: flex;
		flex-direction: column;
		padding: 12px 20px 32px;
		overflow-y: auto;
		overscroll-behavior: contain;
		background: var(--night);
		visibility: hidden;
		opacity: 0;
		transition: opacity 0.16s, visibility 0.16s;
	}
	.open .menu { visibility: visible; opacity: 1; }

	/* the pages first, then how to reach him */
	.contact { order: 1; margin-top: 28px; padding-top: 24px; border-top: 1px solid var(--rule); }
	/* each row's glass reaches 12px past its words, inside the menu's 20px sides */
	.nav { margin: 0 -12px; }
	/* rows sit close and groups stand apart, so each group reads as one */
	.group { margin-top: 24px; }
	.group .eyebrow { margin: 0 12px 4px; font-size: 10.5px; }
	.item { align-items: center; min-height: 32px; margin: 0; padding: 0 11px; font-size: 15px; -webkit-tap-highlight-color: transparent; }
	.years { font-size: 12px; }
}
@media (prefers-reduced-motion: reduce) {
	.menu { transition: none; }
}
</style>
