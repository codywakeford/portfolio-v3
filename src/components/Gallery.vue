<script setup lang="ts">
// Several pictures at once, small, in a grid: everything visible without clicking through. Holds Figures.
</script>

<template>
	<div class="gallery"><slot /></div>
</template>

<style scoped>
.gallery {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 20px 16px;
	margin: 8px 0 28px;
}
.gallery :deep(.figure) { margin: 0; }
.gallery :deep(figcaption) { font-size: 11px; line-height: 1.45; }
@media (max-width: 640px) {
	.gallery { grid-template-columns: minmax(0, 1fr); }
}
</style>
