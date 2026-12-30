<script setup lang="ts">
// How do square blocks cover a ball? Long segments, curved to fit, and trimmed where two of them meet
import Diagram from './Diagram.vue'

const cx = 150
const cy = 140
const r = 118
const cap = 0.93 // the caps' edge, as a share of the radius: drawn larger than it is, to be seen
const half = Math.sqrt(1 - cap * cap) * r
// the meridians between segments, as seen from the front: every 15 degrees
const meridians = [-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75].map(d => Math.sin(d * Math.PI / 180))
const meridian = (s: number) => {
	const points = Array.from({ length: 41 }, (_, i) => {
		const y = -cap + i / 40 * 2 * cap
		return `${(cx + s * Math.sqrt(1 - y * y) * r).toFixed(1)} ${(cy + y * r).toFixed(1)}`
	})
	return `M${points.join(' L')}`
}
const lines = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
</script>

<template>
	<Diagram
		:width="700" :height="290"
		caption="Left: the segments and the caps, drawn larger than they are. Right: a seam near a pole, where the turn is sharpest."
		label="A globe divided into long segments running from pole to pole like the pieces of an orange, with a small cap at each pole. Beside it, a close view of a seam: two square grids, each turned slightly from the other, trimmed where they meet along one line."
	>
		<defs>
			<clipPath id="globe-west"><rect x="400" y="22" width="140" height="236" /></clipPath>
			<clipPath id="globe-east"><rect x="540" y="22" width="140" height="236" /></clipPath>
		</defs>
		<circle class="box" :cx="cx" :cy="cy" :r="r" />
		<path :d="`${meridian(meridians[5])} L${meridian(meridians[6]).slice(1).split(' L').reverse().join(' L')} Z`" class="hot" />
		<path v-for="s in meridians" :key="s" class="line" :d="meridian(s)" opacity="0.6" />
		<path class="line" :d="`M${cx - half} ${cy - cap * r} H${cx + half} M${cx - half} ${cy + cap * r} H${cx + half}`" />
		<text class="tag mid" :x="cx" y="280">24 segments, 2 caps</text>
		<g clip-path="url(#globe-west)">
			<g transform="rotate(-6 540 140)">
				<path v-for="i in lines" :key="`a${i}`" class="line" :d="`M${540 - i * 28} -40 V320 M340 ${i * 28} H640`" opacity="0.6" />
			</g>
		</g>
		<g clip-path="url(#globe-east)">
			<g transform="rotate(6 540 140)">
				<path v-for="i in lines" :key="`b${i}`" class="line" :d="`M${540 + i * 28} -40 V320 M440 ${i * 28} H740`" opacity="0.6" />
			</g>
		</g>
		<path d="M540 22 V258" stroke="var(--accent)" stroke-width="2" />
		<text class="tag mid" x="540" y="280">where two segments meet</text>
	</Diagram>
</template>
