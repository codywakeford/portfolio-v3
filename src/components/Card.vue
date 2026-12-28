<script setup lang="ts">
// Who this is, at the head of the sidebar: a picture, the name and line, how to reach him, and where else he is.
// Clicking the email or the mobile copies it: a copy mark shows beside it on hover, a tick once copied.
// Each shows once site.ts has it; under bun dev a missing one is marked, so the gap is seen, not forgotten.
import { ref } from 'vue'
import Icon from './Icon.vue'
import { site } from '../site'
import { url } from './shots'

const dev = import.meta.env.DEV

type Row = { icon: 'mail' | 'phone' | 'pin', label: string, value: string, copies: boolean }
const all: Row[] = [
	{ icon: 'mail', label: 'Email', value: site.email, copies: true },
	{ icon: 'phone', label: 'Mobile', value: site.mobile, copies: true },
	{ icon: 'pin', label: 'Based', value: site.place, copies: false },
]
const rows = all.filter(row => row.value || dev)

const avatar: string = site.avatar
const initials = `${site.first[0]}${site.last[0]}`

// the row just copied says so for a moment
const copied = ref<string | null>(null)
async function copy(row: Row) {
	await navigator.clipboard.writeText(row.value)
	copied.value = row.label
	setTimeout(() => { if (copied.value === row.label) copied.value = null }, 1400)
}
</script>

<template>
	<div class="card">
		<div class="who">
			<RouterLink to="/" class="avatar" :aria-label="site.name">
				<img v-if="avatar" :src="url(avatar, 800)" :alt="site.name">
				<span v-else aria-hidden="true">{{ initials }}</span>
			</RouterLink>
			<div class="name">
				<RouterLink to="/" class="mark">{{ site.name }}</RouterLink>
				<p class="status"><i class="dot" aria-hidden="true" />Open to work</p>
			</div>
		</div>

		<p class="bio">{{ site.line }}</p>

		<ul class="reach">
			<li v-for="row in rows" :key="row.label">
				<button
					v-if="row.value && row.copies"
					type="button"
					class="row copyable"
					:class="{ done: copied === row.label }"
					:aria-label="`${row.label}: ${row.value}. Click to copy`"
					:title="copied === row.label ? 'Copied' : 'Click to copy'"
					@click="copy(row)"
				>
					<Icon :name="row.icon" class="glyph" />
					<span class="value">{{ row.value }}</span>
					<Icon :name="copied === row.label ? 'check' : 'copy'" class="mark-copy" />
				</button>
				<span v-else class="row">
					<Icon :name="row.icon" class="glyph" />
					<span v-if="row.value" class="value">{{ row.value }}</span>
					<span v-else class="value missing">{{ row.label.toLowerCase() }} to add</span>
				</span>
			</li>
		</ul>

		<nav class="socials" aria-label="Elsewhere">
			<a v-for="s in site.socials" :key="s.label" :href="s.href" :aria-label="s.label" :title="s.label" class="hit" target="_blank" rel="noopener">
				<Icon :name="s.icon" />
			</a>
		</nav>
	</div>
</template>

<style scoped>
.who { display: flex; align-items: center; gap: 14px; }
.avatar {
	flex: none;
	width: 52px;
	height: 52px;
	display: grid;
	place-items: center;
	border: 1px solid var(--rule-strong);
	border-radius: var(--radius);
	background: rgba(106, 169, 255, 0.06);
	overflow: hidden;
	text-decoration: none;
}
.avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.avatar span { font: 700 15px/1 'Silkscreen', var(--mono); letter-spacing: 0.04em; color: var(--accent); }
.name { min-width: 0; }
.mark { display: block; font-size: 19px; line-height: 1.2; font-weight: 580; letter-spacing: -0.02em; color: var(--ink); text-decoration: none; }
.status { display: flex; align-items: center; gap: 7px; margin: 5px 0 0; font: 11px/1 var(--mono); letter-spacing: 0.06em; color: var(--ink-soft); }
.dot { width: 6px; height: 6px; border-radius: 50%; background: #5fd38d; box-shadow: 0 0 6px rgba(95, 211, 141, 0.7); }

.bio { margin: 10px 0 0; font-size: 13.5px; line-height: 1.55; color: var(--ink-mute); }

.reach { list-style: none; margin: 8px 0 0; padding: 0; display: flex; flex-direction: column; gap: 0; }
.reach li { display: flex; }
.row {
	display: inline-flex;
	align-items: center;
	gap: 10px;
	min-height: 22px;
	max-width: 100%;
	padding: 0;
	border: none;
	background: none;
	text-align: left;
}
.copyable { position: relative; cursor: pointer; }
.glyph { font-size: 13px; color: var(--ink-mute); }
.value { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 12px/1.4 var(--mono); color: var(--ink-soft); }
.copyable:hover .value, .copyable:focus-visible .value { color: var(--accent); }
.missing { color: var(--ink-mute); font-style: italic; opacity: 0.7; }
/* the copy mark sits just after the text without taking its room: seen on hover, and as a tick once copied */
.mark-copy { position: absolute; left: calc(100% + 6px); font-size: 12px; color: var(--ink-mute); opacity: 0; transition: opacity 0.15s; }
.copyable:hover .mark-copy, .copyable:focus-visible .mark-copy { opacity: 1; }
.copyable.done .mark-copy { opacity: 1; color: #5fd38d; }
.socials { display: flex; gap: 2px; margin: 4px -7px 0; }
.socials a { display: flex; padding: 7px; font-size: 16px; color: var(--ink-mute); }
</style>
