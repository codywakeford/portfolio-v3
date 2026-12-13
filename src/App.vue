<script setup lang="ts">
import World from './components/World.vue'
import Sidebar from './components/Sidebar.vue'
import Ground from './components/Ground.vue'
</script>

<template>
	<World />
	<div class="shell">
		<Sidebar />
		<main class="main">
			<RouterView />
		</main>
	</div>
	<Ground />
</template>

<style scoped>
.shell {
	max-width: var(--shell);
	margin: 0 auto;
	padding: 72px var(--gutter) 0;
	display: grid;
	grid-template-columns: var(--nav) minmax(0, 1fr);
	gap: 64px;
	align-items: start;
}
.main { min-width: 0; }

@media (max-width: 900px) {
	.shell { grid-template-columns: minmax(0, 1fr); padding: 0 20px; gap: 40px; }
}
</style>
