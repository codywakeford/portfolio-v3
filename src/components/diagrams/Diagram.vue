<script setup lang="ts">
// A drawn explanation in the writing: an SVG in the page's own type and colours, with its caption.
// Each diagram answers one question. On a small screen it scrolls sideways rather than shrink past reading.
// The shared marks are here: .box, .soft (dashed), .line, .hot (the accent), .lost, and text's .sub and .tag
defineProps<{ caption: string, label: string, width: number, height: number }>()
</script>

<template>
	<figure class="diagram">
		<div class="scroll" tabindex="0" role="group" :aria-label="caption">
			<svg :viewBox="`0 0 ${width} ${height}`" role="img" :aria-label="label">
				<defs>
					<marker id="tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
						<path d="M0 0.5 L7 4 L0 7.5" fill="none" stroke="var(--ink-soft)" stroke-width="1.2" />
					</marker>
				</defs>
				<slot />
			</svg>
		</div>
		<p class="slide" aria-hidden="true">Slide it sideways to see it all ›</p>
		<figcaption>{{ caption }}</figcaption>
	</figure>
</template>

<style>
.diagram { margin: 20px 0 32px; }
.diagram .scroll { overflow-x: auto; }
.diagram svg { display: block; width: 100%; min-width: 600px; height: auto; }
.diagram text { font: 13px var(--sans); fill: var(--ink); }
.diagram text.sub { font-size: 12px; fill: var(--ink-soft); }
.diagram text.tag { font: 11px var(--mono); fill: var(--ink-soft); }
.diagram text.mid { text-anchor: middle; }
.diagram text.accent { fill: var(--accent); }
.diagram .box { fill: rgba(3, 4, 6, 0.72); stroke: var(--rule-strong); }
.diagram .soft { fill: rgba(255, 255, 255, 0.02); stroke: var(--ink-mute); stroke-dasharray: 5 4; }
.diagram .line { fill: none; stroke: var(--ink-soft); stroke-width: 1.2; }
.diagram .hot { fill: var(--accent-lo); stroke: var(--accent); }
.diagram .lost { fill: rgba(245, 200, 74, 0.08); stroke: var(--coin); stroke-dasharray: 4 3; }
.diagram .stop { stroke: var(--coin); stroke-width: 1.2; }
/* where it's wider than the page: the sidebar goes at 900px, and the writing has 40px of margins */
.diagram .slide { display: none; margin: 10px 0 0; font: 12px/1.5 var(--mono); color: var(--accent); }
@media (max-width: 640px) { .diagram .slide { display: block; } }
.diagram figcaption { margin-top: 12px; font: 12px/1.5 var(--mono); color: var(--ink-mute); }
</style>
