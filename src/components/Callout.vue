<script setup lang="ts">
// An aside in the writing: a note the reader can skip, set apart from the argument
defineProps<{ label?: string }>()
</script>

<template>
	<aside class="callout">
		<p class="eyebrow"><b>{{ label ?? 'Note' }}</b></p>
		<div class="text"><slot /></div>
	</aside>
</template>

<style scoped>
.callout { margin: 0 0 32px; padding: 18px 22px; border: 1px solid var(--rule); border-radius: var(--radius); }
.eyebrow { margin: 0 0 6px; font-size: 10.5px; }
.text { font-size: 14.5px; line-height: 1.65; }
.text :deep(p:last-child) { margin-bottom: 0; }
</style>
