<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// What's on this page: the article's headings, with the one being read lit
const props = defineProps<{ root: HTMLElement | null }>()

type Heading = { id: string, text: string, level: number }
const headings = ref<Heading[]>([])
const active = ref('')
let frame = 0

onMounted(() => {
	if (!props.root) throw new Error('Toc: mounted without its article')
	headings.value = [...props.root.querySelectorAll<HTMLElement>('h2[id], h3[id]')].map(h => ({
		id: h.id,
		text: h.textContent ?? '',
		level: h.tagName === 'H2' ? 2 : 3,
	}))
	window.addEventListener('scroll', onScroll, { passive: true })
	spy()
})
onBeforeUnmount(() => {
	window.removeEventListener('scroll', onScroll)
	cancelAnimationFrame(frame)
})

function onScroll() {
	cancelAnimationFrame(frame)
	frame = requestAnimationFrame(spy)
}

// the last heading above the reading line; at the very bottom, the last heading
function spy() {
	const line = 120
	const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
	let current = headings.value[0]?.id ?? ''
	for (const h of headings.value) {
		const el = document.getElementById(h.id)
		if (el && el.getBoundingClientRect().top <= line) current = h.id
	}
	if (atBottom && headings.value.length) current = headings.value[headings.value.length - 1].id
	active.value = current
}
</script>

<template>
	<nav v-if="headings.length" class="toc">
		<h2 class="eyebrow">On this page</h2>
		<a v-for="h in headings" :key="h.id" :href="`#${h.id}`" :class="['entry', 'hit', `l${h.level}`, { on: h.id === active }]">
			{{ h.text }}
		</a>
	</nav>
</template>

<style scoped>
.toc { position: sticky; top: 72px; display: flex; flex-direction: column; margin: 0 -9px; }
.eyebrow { margin: 0 9px 10px; font-size: 10.5px; }
.entry {
	margin: 1px 0;
	padding: 3px 8px;
	font-size: 13px;
	line-height: 1.45;
	color: var(--ink-mute);
	text-decoration: none;
}
.entry.l3 { padding-left: 20px; }
</style>
