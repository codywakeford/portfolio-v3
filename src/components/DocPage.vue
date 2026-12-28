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

const body = ref<HTMLElement | null>(null)

useHead({
	title: () => page.value ? `${title.value} · ${site.name}` : site.name,
	meta: [
		{ name: 'description', content: () => summary.value },
		{ property: 'og:title', content: () => page.value ? title.value : site.name },
		{ property: 'og:description', content: () => summary.value },
		{ property: 'og:type', content: 'website' },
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
				<h1 class="title">{{ title }}</h1>
				<Viewer v-if="shown.length" :key="route.path" :items="shown" />
				<p class="summary">{{ summary }}</p>

				<dl class="facts">
					<div v-for="f in facts" :key="f.label" class="fact">
						<dt class="eyebrow">{{ f.label }}</dt>
						<dd>{{ f.value }}</dd>
					</div>
					<div v-if="page?.links.length" class="fact">
						<dt class="eyebrow">Links</dt>
						<dd class="links">
							<a v-for="link in page.links" :key="link.href" :href="link.href" target="_blank" rel="noopener">
								{{ link.label }}<Icon name="out" />
							</a>
						</dd>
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
.links { display: flex; flex-wrap: wrap; gap: 4px 16px; }
.links a { display: inline-flex; align-items: center; gap: 3px; color: var(--accent); text-decoration: none; white-space: nowrap; }
.links a:hover { text-decoration: underline; text-underline-offset: 3px; }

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
