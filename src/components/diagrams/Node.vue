<script setup lang="ts">
// A box in a diagram: a title, and under it a quieter line. `hot` is what the diagram is about; `soft` is outside it
withDefaults(defineProps<{ x: number, y: number, w: number, h?: number, title: string, sub?: string, kind?: 'box' | 'hot' | 'soft' }>(), { h: 52, kind: 'box' })
</script>

<template>
	<g>
		<rect :class="kind" :x="x" :y="y" :width="w" :height="h" rx="3" />
		<text class="mid" :x="x + w / 2" :y="y + h / 2 + (sub ? -4 : 4.5)">{{ title }}</text>
		<text v-if="sub" class="sub mid" :x="x + w / 2" :y="y + h / 2 + 14">{{ sub }}</text>
	</g>
</template>
