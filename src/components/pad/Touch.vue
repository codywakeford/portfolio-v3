<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { Game } from '../../game'

// Flying by touch. Hold anywhere and slide: the further from where the thumb went down, the harder it
// turns; let go and it's straight. Buttons come only with what they work: the throttle for an engine that
// has one, the jets, and a big one while a stage would drop cleanly.
const props = defineProps<{ game: Game, tilting: boolean }>()
const emit = defineEmits<{ thumb: [down: boolean] }>()
const FULL = 58    // px from where the thumb went down for all of it
const STILL = 3    // px that's only a thumb settling
const SURE = 0.35  // how much steering shows it's understood

const f = computed(() => props.game.hangar.now.value.figures)
const hud = props.game.hud
const input = props.game.input

// the thumb: which it is, and where it went down
const thumb = ref<{ id: number, x: number, y: number } | null>(null)
const learned = ref(false)
watch(() => input.turn, turn => { if (Math.abs(turn) > SURE) learned.value = true })

function down(e: PointerEvent) {
	if (thumb.value) return
	;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
	thumb.value = { id: e.pointerId, x: e.clientX, y: e.clientY }
	input.turn = 0
	emit('thumb', true)
}
function move(e: PointerEvent) {
	const at = thumb.value
	if (!at || at.id !== e.pointerId) return
	const off = e.clientX - at.x
	// past all of it the middle comes along, so turning back answers at once
	if (Math.abs(off) > FULL) at.x = e.clientX - Math.sign(off) * FULL
	input.turn = Math.abs(off) < STILL ? 0 : Math.max(-1, Math.min(1, (off - Math.sign(off) * STILL) / (FULL - STILL)))
}
function up(e: PointerEvent) {
	if (thumb.value?.id !== e.pointerId) return
	thumb.value = null
	input.turn = 0
	emit('thumb', false)
}
const hold = (key: 'up' | 'down', on: boolean, e: PointerEvent) => {
	if (on) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
	input[key] = on
}
onBeforeUnmount(() => {
	emit('thumb', false)
	input.turn = 0
	input.up = false
	input.down = false
})
</script>

<template>
	<div class="touch" @click.stop @contextmenu.prevent>
		<div class="sky" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" />
		<div v-if="thumb && !tilting" class="stick" :style="{ left: `${thumb.x}px`, top: `${thumb.y}px` }"><i :style="{ transform: `translateX(${input.turn * 34}px)` }" /></div>
		<p v-if="!learned" class="how">{{ tilting ? 'Lean the phone to steer' : 'Hold and slide to steer' }}<b>‹ ›</b></p>

		<button v-if="hud.clean" class="press drop" type="button" @pointerdown="game.stage()">Drop it now</button>
		<div class="right">
			<template v-if="f.throttle">
				<button class="press" type="button" @pointerdown="hold('down', true, $event)" @pointerup="hold('down', false, $event)" @pointercancel="hold('down', false, $event)">▼<i>Ease</i></button>
				<button class="press" :class="{ lit: hud.home?.light }" type="button" @pointerdown="hold('up', true, $event)" @pointerup="hold('up', false, $event)" @pointercancel="hold('up', false, $event)">▲<i>{{ Math.round(hud.throttle * 100) }}%</i></button>
			</template>
			<template v-if="f.dash">
				<button class="press" :class="{ spent: !hud.dashes }" type="button" aria-label="Dash left" @pointerdown="game.dash(-1)">«<i>Dash</i></button>
				<button class="press" :class="{ spent: !hud.dashes }" type="button" aria-label="Dash right" @pointerdown="game.dash(1)">»<i>Dash</i></button>
			</template>
		</div>
	</div>
</template>

<style scoped>
.touch { position: fixed; inset: 0; z-index: 4; font-family: var(--pixel); touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
.sky { position: absolute; inset: 0; touch-action: none; }
.stick { position: absolute; width: 104px; height: 36px; margin: -18px 0 0 -52px; border: 2px solid rgba(241, 234, 216, 0.4); border-radius: 18px; pointer-events: none; }
.stick i { position: absolute; left: 50%; top: 50%; width: 24px; height: 24px; margin: -12px 0 0 -12px; background: rgba(241, 234, 216, 0.75); border-radius: 50%; }
.how { position: absolute; left: 20px; bottom: calc(46px + env(safe-area-inset-bottom)); width: 150px; margin: 0; text-align: center; font-size: 14px; line-height: 1.35; color: #f1ead8; text-shadow: 2px 2px 0 #000; pointer-events: none; }
.how b { display: block; font-weight: 400; font-size: 26px; letter-spacing: 0.4em; margin-right: -0.4em; animation: how 0.9s steps(6) infinite alternate; }
@keyframes how { from { transform: translateX(-16px); } to { transform: translateX(16px); } }
.right { position: absolute; right: calc(12px + env(safe-area-inset-right)); bottom: calc(20px + env(safe-area-inset-bottom)); display: grid; grid-template-columns: auto auto; gap: 8px; pointer-events: none; }
.press i { display: block; margin-top: 5px; font-style: normal; font-size: 9px; color: #c8cfdf; }
.press { min-width: 58px; height: 58px; padding: 0; font: 20px/1 var(--pixel); color: #f1ead8; background: rgba(12, 15, 24, 0.55); border: 2px solid #c8cfdf; box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.45); pointer-events: auto; touch-action: none; }
.press:active { background: rgba(106, 169, 255, 0.45); transform: translate(2px, 2px); box-shadow: none; }
.press.spent { opacity: 0.4; }
.press.lit { color: #ffd27a; border-color: #ffd27a; animation: blink 0.5s steps(2) infinite; }
.drop { position: absolute; left: 50%; bottom: calc(190px + env(safe-area-inset-bottom)); transform: translateX(-50%); padding: 0 22px; font-size: 18px; color: #1a1206; background: #ffd27a; border-color: #fff2c4; white-space: nowrap; }
.drop:active { background: #fff2c4; transform: translateX(-50%); }
@keyframes blink { 50% { opacity: 0.5; } }
@media (prefers-reduced-motion: reduce) { .how b, .press.lit { animation: none; } }
</style>
