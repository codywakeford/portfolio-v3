<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'
import Toc from './Toc.vue'
import Icon from './Icon.vue'
import Viewer from './Viewer.vue'
import { groups, media, projects } from '../content'
import { site } from '../site'

// Every markdown page renders inside this: its header, the writing, the way on, and what's on the page.
// The frontmatter arrives raw from the markdown plugin; project pages were already checked by content/.
const props = defineProps<{ frontmatter: Record<string, any> }>()

const route = useRoute()
const page = computed(() => projects.find(p => p.path === route.path))
const group = computed(() => groups.find(g => g.group === page.value?.group))
const title = computed(() => props.frontmatter.title as string)
const summary = computed(() => props.frontmatter.summary as string)
// a project's pictures were checked with the rest of its frontmatter; the overview's are checked here
const shown = computed(() => page.value?.media ?? media('overview.md', props.frontmatter.media))

// a link in the writing to another page of the site moves within the app, as the sidebar's do, so the
// world and the game carry on rather than the whole site loading again
const router = useRouter()
function follow(event: MouseEvent) {
	if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
	const link = (event.target as HTMLElement).closest('a')
	if (!link || link.target || link.origin !== window.location.origin) return
	event.preventDefault()
	router.push(link.pathname + link.hash)
}

// a project shows its role and years; the overview shows who and where
const facts = computed(() => page.value
	? [{ label: 'Role', value: page.value.role }, { label: 'Years', value: page.value.years }]
	: site.facts)

// the reading order is the sidebar's: the overview, then each project
const order = [{ path: '/', title: 'Overview' }, ...projects]
const index = computed(() => order.findIndex(p => p.path === route.path))
const prev = computed(() => order[index.value - 1])
const next = computed(() => order[index.value + 1])

// a page's links sit beside its title as icon buttons, the icon read from what the link is
type Glyph = 'github' | 'book' | 'play' | 'store' | 'paper' | 'box' | 'shield' | 'map' | 'globe'
function glyph(link: { label: string, href: string }): Glyph {
	const label = link.label.toLowerCase()
	if (link.href.includes('github.com') && label === 'source') return 'github'
	if (label === 'docs') return 'book'
	if (label.startsWith('play')) return 'play'
	if (label === 'marketplace') return 'store'
	if (label.includes('paper')) return 'paper'
	if (label === 'registry' || label.includes('cognet')) return 'box'
	if (label === 'escalations') return 'shield'
	if (label.includes('planning')) return 'map'
	return 'globe'
}

const body = ref<HTMLElement | null>(null)

const address = () => `${site.url}${route.path === '/' ? '/' : route.path}`
useHead({
	title: () => page.value ? `${title.value} · ${site.name}` : `${site.name} · ${site.title}`,
	link: [{ rel: 'canonical', href: address }],
	meta: [
		{ name: 'description', content: () => summary.value },
		{ property: 'og:title', content: () => page.value ? title.value : site.name },
		{ property: 'og:description', content: () => summary.value },
		{ property: 'og:type', content: 'website' },
		{ property: 'og:url', content: address },
		// the picture a shared link shows: the launch pad at dusk, his name over it (public/share.jpg)
		{ property: 'og:image', content: `${site.url}/share.jpg` },
		{ property: 'og:image:width', content: '1200' },
		{ property: 'og:image:height', content: '630' },
		{ property: 'og:image:alt', content: `${site.name}: a rocket on its launch pad by a lake at dusk` },
		{ name: 'twitter:card', content: 'summary_large_image' },
	],
})
</script>

<template>
	<div class="doc">
		<article class="article">
			<header class="header">
				<p class="eyebrow">
					<template v-if="page && page.title === group?.label"><b>{{ group.label }}</b></template>
					<template v-else-if="page"><b>{{ group?.label }}</b> <i>//</i> {{ page.title }}</template>
					<template v-else><b>Overview</b></template>
				</p>
				<div class="titled">
					<h1 class="title">{{ title }}</h1>
					<nav v-if="page?.links.length" class="links" aria-label="Links">
						<a v-for="link in page.links" :key="link.href" :href="link.href" target="_blank" rel="noopener" class="hit link" :aria-label="link.label" :data-label="link.label">
							<Icon :name="glyph(link)" />
						</a>
					</nav>
				</div>
				<Viewer v-if="shown.length" :key="route.path" :items="shown" />
				<p class="summary">{{ summary }}</p>

				<dl class="facts">
					<div v-for="f in facts" :key="f.label" class="fact">
						<dt class="eyebrow">{{ f.label }}</dt>
						<dd>{{ f.value }}</dd>
					</div>
</dl>
			</header>

			<div ref="body" class="body" @click="follow">
				<slot />
			</div>

			<footer class="pager">
				<RouterLink v-if="prev" :to="prev.path" class="step">
					<span class="eyebrow">← Previous</span>
					<span class="name">{{ prev.title }}</span>
				</RouterLink>
				<span v-else />
				<RouterLink v-if="next" :to="next.path" class="step next">
					<span class="eyebrow">Next →</span>
					<span class="name">{{ next.title }}</span>
				</RouterLink>
			</footer>
		</article>

		<aside class="aside">
			<Toc v-if="body" :root="body" />
		</aside>
	</div>
</template>

<style scoped>
.doc {
	display: grid;
	grid-template-columns: minmax(0, 1fr) var(--toc);
	gap: 64px;
	align-items: start;
}
.article { min-width: 0; max-width: 700px; }
/* as tall as the article, so the contents inside can stick */
.aside { align-self: stretch; }

.header { margin-bottom: 64px; }
.header > .eyebrow { margin: 0 0 22px; }
.title { margin: 0; font-size: 52px; line-height: 1.04; font-weight: 560; letter-spacing: -0.035em; color: var(--ink); }
.summary { margin: 24px 0 0; font-size: 19px; line-height: 1.6; color: var(--ink-soft); max-width: 36em; }

.facts {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
	gap: 20px 32px;
	margin: 40px 0 0;
	padding-top: 20px;
	border-top: 1px solid var(--rule);
}
.fact { min-width: 0; }
.fact dt { margin-bottom: 6px; font-size: 10.5px; }
.fact dd { margin: 0; font-size: 14.5px; line-height: 1.5; color: var(--ink); }
.titled { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; }
.links { display: flex; flex: none; gap: 2px; margin: 8px -8px 0 0; }
.link { position: relative; display: grid; place-items: center; width: 38px; height: 38px; font-size: 19px; color: var(--ink-soft); }
.link:hover { color: var(--accent); }
@media (max-width: 640px) { .titled { flex-direction: column; gap: 12px; } .links { margin: 0 0 0 -8px; } }
/* the name of the link, shown under it on hover or focus */
.link::after {
	content: attr(data-label);
	position: absolute; top: calc(100% + 6px); left: 50%; transform: translateX(-50%);
	padding: 3px 8px; border: 1px solid var(--rule-strong); border-radius: var(--radius); background: var(--night); color: var(--ink);
	font-size: 11.5px; font-weight: 500; white-space: nowrap; pointer-events: none;
	opacity: 0; transition: opacity 120ms;
}
.link:hover::after, .link:focus-visible::after { opacity: 1; }

.pager { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 96px; padding-top: 24px; border-top: 1px solid var(--rule); }
.step { display: flex; flex-direction: column; gap: 8px; text-decoration: none; min-width: 0; }
.step.next { text-align: right; align-items: flex-end; }
.step .eyebrow { font-size: 10.5px; transition: color 120ms; }
.step .name { font-size: 20px; letter-spacing: -0.015em; color: var(--ink); transition: color 120ms; }
.step:hover .name, .step:hover .eyebrow { color: var(--accent); }

@media (max-width: 1100px) {
	.doc { grid-template-columns: minmax(0, 1fr); }
	.aside { display: none; }
}
@media (max-width: 640px) {
	.title { font-size: 38px; }
	.summary { font-size: 17px; }
	.header { margin-bottom: 48px; }
	.step .name { font-size: 17px; }
}
</style>
