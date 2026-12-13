<script setup lang="ts">
import { ref } from 'vue'
import { site } from '../site'
import Pad from './pad/Pad.vue'

// The bottom of the page is the ground the rocket launches from. The world draws the land and the
// pad; this leaves the room for them and says where the ground line is on screen.
const DEPTH = 130  // pixels of ground below the line

const el = ref<HTMLElement | null>(null)
defineExpose({
	line: () => el.value ? el.value.getBoundingClientRect().bottom - DEPTH : null,
})
</script>

<template>
	<footer ref="el" class="ground">
		<Pad :depth="DEPTH" />
		<div class="base">
			<p class="eyebrow"><b>Launch pad</b> <i>//</i> click the rocket to change it</p>
			<p class="eyebrow">© {{ new Date().getFullYear() }} {{ site.name }}</p>
		</div>
	</footer>
</template>

<style scoped>
.ground { position: relative; height: max(620px, 85vh); margin-top: 80px; }
.base {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 28px;
	max-width: var(--shell);
	margin: 0 auto;
	padding: 0 var(--gutter);
	display: flex;
	justify-content: space-between;
}
.base .eyebrow { margin: 0; font-size: 10.5px; }
.base { pointer-events: none; }
</style>
