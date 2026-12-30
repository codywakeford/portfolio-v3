<script setup lang="ts">
// The CV: on screen in the site's own look, and on paper as one plain A4 page with nothing of the site around it.
// Its links are whole addresses, so they still work from a saved PDF; clicked here, they move within the site.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'
import Icon from './Icon.vue'
import { cv } from '../content/cv'
import { site } from '../site'

const bare = (href: string) => href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
const github = site.socials.find(s => s.icon === 'github')!.href
const linkedin = site.socials.find(s => s.icon === 'linkedin')!.href

const router = useRouter()
function follow(event: MouseEvent, to: string) {
	if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
	event.preventDefault()
	router.push(to)
}
const print = () => window.print()

// the whole CV as plain text, for the application forms that want it pasted in
const text = () => [
	site.name,
	cv.title,
	[site.place, site.email, site.mobile].join(' | '),
	[site.url, github, linkedin].join(' | '),
	'',
	cv.profile,
	'',
	'EXPERIENCE',
	...cv.jobs.flatMap(job => [
		'',
		`${job.role}, ${job.at} (${job.years})`,
		...(job.text ? [job.text] : []),
		...(job.work ?? []).map(w => `- ${w.name}, ${w.kind}. ${w.text}`),
	]),
	'',
	'SKILLS',
	'',
	...cv.skills.map(s => `${s.label}: ${s.text}`),
].join('\n')
const copied = ref(false)
async function copy() {
	await navigator.clipboard.writeText(text())
	copied.value = true
	setTimeout(() => { copied.value = false }, 1400)
}

// the title is also the name a browser gives the saved PDF
useHead({
	title: `${site.name} CV`,
	link: [{ rel: 'canonical', href: `${site.url}/cv` }],
	meta: [
		{ name: 'description', content: cv.profile },
		{ property: 'og:title', content: `${site.name} CV` },
		{ property: 'og:description', content: cv.title },
		{ property: 'og:url', content: `${site.url}/cv` },
		{ property: 'og:image', content: `${site.url}/share.jpg` },
	],
})
</script>

<template>
	<article class="cv">
		<header class="top">
			<div>
				<h1>{{ site.name }}</h1>
				<p class="title">{{ cv.title }}</p>
			</div>
			<div class="tools">
				<a class="hit" href="/cody-wakeford-cv.pdf" download aria-label="Download as PDF" title="Download as PDF"><Icon name="download" /></a>
				<button type="button" class="hit" aria-label="Print" title="Print" @click="print"><Icon name="printer" /></button>
				<button type="button" class="hit" :class="{ done: copied }" :aria-label="copied ? 'Copied' : 'Copy as text'" :title="copied ? 'Copied' : 'Copy as text'" @click="copy"><Icon :name="copied ? 'check' : 'copy'" /></button>
			</div>
		</header>
		<p class="reach">
			<span>{{ site.place }}</span>
			<a :href="`mailto:${site.email}`">{{ site.email }}</a>
			<span>{{ site.mobile }}</span>
			<a :href="site.url" @click="follow($event, '/')">{{ bare(site.url) }}</a>
			<a :href="github">{{ bare(github) }}</a>
			<a :href="linkedin">LinkedIn</a>
		</p>

		<p class="profile">{{ cv.profile }}</p>

		<section>
			<h2>Experience</h2>
			<div v-for="job in cv.jobs" :key="job.role" class="job">
				<h3><span>{{ job.role }}, <em>{{ job.at }}</em></span> <span class="years">{{ job.years }}</span></h3>
				<p v-if="job.text">{{ job.text }}</p>
				<ul v-if="job.work">
					<li v-for="w in job.work" :key="w.name">
						<a v-if="w.to" class="name" :href="site.url + w.to" @click="follow($event, w.to)">{{ w.name }}</a><b v-else class="name">{{ w.name }}</b><span class="kind">, {{ w.kind }}.</span>
						{{ w.text }}
					</li>
				</ul>
			</div>
		</section>

		<section>
			<h2>Skills</h2>
			<dl>
				<div v-for="s in cv.skills" :key="s.label"><dt>{{ s.label }}</dt><dd>{{ s.text }}</dd></div>
			</dl>
		</section>
	</article>
</template>

<style scoped>
.cv { max-width: 760px; font-size: 15px; line-height: 1.6; color: var(--ink-soft); }
.top { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; }
h1 { margin: 0; font-size: 44px; line-height: 1.05; font-weight: 560; letter-spacing: -0.035em; color: var(--ink); }
.title { margin: 10px 0 0; font-size: 17px; color: var(--ink); }
.tools { flex: none; display: flex; gap: 4px; margin-top: 4px; }
.tools > * { display: flex; padding: 9px; font-size: 19px; color: var(--ink-soft); cursor: pointer; }
.tools > :not(:hover) { background: none; }
.tools .done { color: #5fd38d; }
.reach { display: flex; flex-wrap: wrap; gap: 2px 18px; margin: 16px 0 0; font: 12px/1.7 var(--mono); }
.reach a { text-decoration: none; }
.reach a:hover { color: var(--accent); }
.profile { margin: 28px 0 0; font-size: 17px; color: var(--ink); }

h2 { margin: 44px 0 0; padding-bottom: 8px; border-bottom: 1px solid var(--rule); font: 500 11px/1.4 var(--mono); letter-spacing: 0.14em; text-transform: uppercase; color: var(--accent); }
.job { margin-top: 24px; }
h3 { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; margin: 0; font-size: 17px; line-height: 1.4; font-weight: 560; color: var(--ink); }
h3 em { font-style: normal; font-weight: 400; }
.years { flex: none; font: 12px/1 var(--mono); color: var(--ink-mute); }
.job p { margin: 6px 0 0; }
ul { list-style: none; margin: 12px 0 0; padding: 0; }
li { margin-top: 10px; padding-left: 16px; border-left: 1px solid var(--rule-strong); }
.name { font-weight: 560; color: var(--accent); text-decoration: none; }
a.name:hover { text-decoration: underline; }
.kind { color: var(--ink); }
dl { margin: 16px 0 0; }
dl div { display: grid; grid-template-columns: 110px 1fr; gap: 16px; margin-top: 6px; }
dt { color: var(--ink); }
dd { margin: 0; }

@media (max-width: 640px) {
	.top { flex-direction: column; gap: 10px; }
	.tools { margin: 0 0 0 -12px; }
	.tools > * { padding: 12px; font-size: 20px; }
	h1 { font-size: 36px; }
	h3 { flex-wrap: wrap; gap: 2px 16px; }
	dl div { grid-template-columns: 1fr; gap: 0; margin-top: 12px; }
}

@media print {
	.cv { max-width: none; font-size: 9.6pt; line-height: 1.4; color: #222; }
	h1 { font-size: 21pt; color: #000; }
	.title { margin-top: 3pt; font-size: 11pt; color: #000; }
	.tools { display: none; }
	.reach { margin-top: 5pt; justify-content: space-between; gap: 0 6pt; font: 8.2pt/1.5 var(--sans); color: #222; }
	.profile { margin-top: 9pt; font-size: 10pt; color: #000; }
	h2 { margin-top: 13pt; padding-bottom: 2pt; border-color: #999; font: 600 8.6pt/1.3 var(--sans); letter-spacing: 0.08em; color: #000; }
	.job { margin-top: 8pt; }
	h3 { font-size: 10.8pt; color: #000; }
	.years { font: 9.2pt/1 var(--sans); color: #222; }
	.job p { margin-top: 2pt; }
	ul { margin-top: 3pt; }
	li { margin-top: 3.5pt; padding-left: 8pt; border-color: #bbb; break-inside: avoid; }
	.name, .kind, dt { color: #000; }
	dl { margin-top: 5pt; }
	dl div { grid-template-columns: 62pt 1fr; gap: 8pt; margin-top: 1.5pt; }
	dt { font-weight: 560; }
}
</style>

<style>
/* on paper there's only the CV: no sky, no sidebar, no launch pad */
@media print {
	/* the browser prints its own labels (title, address, date) in the page's margin: with none, there are none,
	   and the sheet keeps its white edge as padding */
	@page { size: A4; margin: 0; }
	html:has(.cv) { background: #fff; color-scheme: light; }
	html:has(.cv) body { min-height: 0; background: #fff; }
	html:has(.cv) #app > :not(.shell) { display: none !important; }
	html:has(.cv) .shell { display: block; max-width: none; padding: 13mm 15mm; }
	html:has(.cv) .sidebar { display: none; }
}
</style>
