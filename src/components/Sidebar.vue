<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Icon from './Icon.vue'
import { groups } from '../content'
import { site } from '../site'

// Who this is, the site's contents, and where else to find him.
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
			<RouterLink to="/" class="mark">{{ site.name }}</RouterLink>
			<button class="toggle hit" :aria-expanded="open" aria-label="Menu" @click="open = !open">
				<Icon :name="open ? 'close' : 'menu'" />
			</button>
		</header>
		<p class="bio">{{ site.line }}</p>

		<div class="menu">
			<nav class="nav">
				<RouterLink to="/" class="item hit">Overview</RouterLink>
				<section v-for="g in groups" v-show="g.pages.length" :key="g.group" class="group">
					<h2 class="eyebrow">{{ g.label }}</h2>
					<RouterLink v-for="page in g.pages" :key="page.slug" :to="page.path" class="item hit">
						<span>{{ page.title }}</span>
						<span class="years">{{ page.years }}</span>
					</RouterLink>
				</section>
				<section v-if="dev.length" class="group">
					<h2 class="eyebrow">Dev</h2>
					<RouterLink v-for="d in dev" :key="d.to" :to="d.to" class="item hit">{{ d.label }}</RouterLink>
				</section>
			</nav>

			<footer class="socials">
				<a v-for="s in site.socials" :key="s.label" :href="s.href" :aria-label="s.label" :title="s.label" class="hit" target="_blank" rel="noopener">
					<Icon :name="s.icon" />
				</a>
			</footer>
		</div>
	</aside>
</template>

<style scoped>
.sidebar { position: sticky; top: 72px; }

.head { display: flex; align-items: center; justify-content: space-between; }
.mark { font-size: 19px; line-height: 1.2; font-weight: 580; letter-spacing: -0.02em; color: var(--ink); text-decoration: none; }
.bio { margin: 10px 0 0; font-size: 13.5px; line-height: 1.55; color: var(--ink-mute); }
.toggle { display: none; background: none; padding: 7px; margin-right: -8px; font-size: 19px; color: var(--ink); cursor: pointer; }

.nav { margin: 36px -10px 0; }
.group { margin-top: 28px; }
.group .eyebrow { margin: 0 10px 8px; font-size: 10.5px; }

.item {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 12px;
	padding: 4px 9px;
	margin: 1px 0;
	font-size: 14px;
	line-height: 1.5;
	color: var(--ink-soft);
	text-decoration: none;
	white-space: nowrap;
}
.years { font: 11px/1 var(--mono); color: var(--ink-mute); }
.item.router-link-exact-active .years { color: inherit; opacity: 0.65; }

.socials { display: flex; gap: 4px; margin: 32px -8px 0; }
.socials a { display: flex; padding: 7px; font-size: 16px; color: var(--ink-mute); }

@media (max-width: 900px) {
	.sidebar { position: sticky; top: 0; z-index: 10; margin: 0 -20px; padding: 14px 20px; background: rgba(5, 7, 11, 0.9); border-bottom: 1px solid var(--rule); }
	.toggle { display: flex; }
	.bio, .menu { display: none; }
	.open .bio { display: block; }
	.open .menu { display: block; max-height: calc(100vh - 120px); overflow-y: auto; }
	.nav { margin-top: 20px; }
	.socials { padding-top: 16px; border-top: 1px solid var(--rule); margin: 24px 0 4px; }
}
</style>
