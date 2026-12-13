<script setup lang="ts">
import { site } from '../site'

// The page's footer is the ground the rocket will launch from.
// TEMP (2026-12-13): a drawn silhouette and an empty pad; the game arrives in a later sprint.
</script>

<template>
	<footer class="ground">
		<svg class="land" viewBox="0 0 1600 220" preserveAspectRatio="none" aria-hidden="true">
			<path class="far" d="M0 120 L120 96 L260 110 L420 70 L560 98 L700 84 L860 112 L1010 76 L1180 104 L1340 80 L1480 100 L1600 88 L1600 220 L0 220 Z" />
			<path class="near" d="M0 160 L180 150 L360 164 L560 146 L740 158 L800 156 L860 156 L1000 150 L1200 166 L1400 148 L1600 160 L1600 220 L0 220 Z" />
		</svg>
		<div class="pad" aria-hidden="true">
			<div class="tower" />
			<div class="deck" />
		</div>
		<div class="base">
			<p class="eyebrow"><b>Launch pad</b> // under construction</p>
			<p class="eyebrow">© {{ new Date().getFullYear() }} {{ site.name }}</p>
		</div>
	</footer>
</template>

<style scoped>
.ground { position: relative; margin-top: 120px; height: 300px; overflow: hidden; }
.land { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 220px; }
.far { fill: #080b10; stroke: rgba(106, 169, 255, 0.14); stroke-width: 1; vector-effect: non-scaling-stroke; }
.near { fill: #0b0e13; stroke: rgba(255, 255, 255, 0.08); stroke-width: 1; vector-effect: non-scaling-stroke; }

/* sits on the near ridge's flat stretch, about half way across */
.pad { position: absolute; left: 50%; bottom: calc(220px * (1 - 156 / 220)); transform: translateX(-50%); width: 70px; height: 90px; }
.tower { position: absolute; left: 10px; bottom: 6px; width: 6px; height: 84px; background: repeating-linear-gradient(0deg, #1b222c 0 6px, #0b0e13 6px 9px); }
.deck { position: absolute; left: 0; right: 0; bottom: 0; height: 6px; background: #1b222c; border-top: 1px solid rgba(106, 169, 255, 0.4); }

.base {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 18px;
	max-width: var(--shell);
	margin: 0 auto;
	padding: 0 var(--gutter);
	display: flex;
	justify-content: space-between;
}
.base .eyebrow { margin: 0; font-size: 10.5px; }
</style>
