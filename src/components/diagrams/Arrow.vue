<script setup lang="ts">
// A line with a head; `both` puts one at each end. Its label is placed by hand, clear of the line
defineProps<{ d: string, both?: boolean, label?: string, at?: [number, number] }>()
</script>

<template>
	<g>
		<path class="line" :d="d" marker-end="url(#tip)" :marker-start="both ? 'url(#tip)' : undefined" />
		<text v-if="label && at" class="tag mid" :x="at[0]" :y="at[1]">{{ label }}</text>
	</g>
</template>
