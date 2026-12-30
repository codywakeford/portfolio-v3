<script setup lang="ts">
// The line on what he does, how to reach him, and where else he is.
// Clicking the email or the mobile copies it: a copy mark shows beside it on hover, a tick once copied.
// Each shows once site.ts has it; under bun dev a missing one is marked, so the gap is seen, not forgotten.
import { ref } from 'vue'
import Icon from './Icon.vue'
import { site } from '../site'

const dev = import.meta.env.DEV

type Row = { icon: 'mail' | 'phone' | 'pin', label: string, value: string, copies: boolean }
const all: Row[] = [
	{ icon: 'mail', label: 'Email', value: site.email, copies: true },
	{ icon: 'phone', label: 'Mobile', value: site.mobile, copies: true },
	{ icon: 'pin', label: 'Based', value: site.place, copies: false },
]
const rows = all.filter(row => row.value || dev)

// the row just copied says so for a moment
const copied = ref<string | null>(null)
async function copy(row: Row) {
	await navigator.clipboard.writeText(row.value)
	copied.value = row.label
	setTimeout(() => { if (copied.value === row.label) copied.value = null }, 1400)
}
</script>

<template>
	<div class="contact">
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
			<RouterLink to="/cv" aria-label="CV" title="CV" class="hit"><Icon name="cv" /></RouterLink>
		</nav>
	</div>
</template>

<style scoped>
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

/* on small screens, rows a thumb can hit */
@media (max-width: 900px) {
	.bio { margin: 0; font-size: 15px; }
	.row { min-height: 34px; gap: 12px; }
	.glyph { font-size: 16px; }
	.value { font-size: 14px; }
	.socials { margin: 4px -12px 0; }
	.socials a { padding: 12px; font-size: 20px; }
}
</style>
