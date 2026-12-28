<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Game } from '../../game'
import { format } from './format'
import Glyph from './Glyph.vue'

// The game's HUD while a rocket flies: the height and the band at the top, coins in gold at the top
// right with each catch popping into them, the way out under them; at the bottom left the fuel (and
// boosters) as segmented gauges and the hull as pips; at the bottom the throttle and the keys. As wide
// as the site and centred on it. The gauges are chunky game pieces; what's read (the keys, the way out)
// is the site's glass, in the game's pixel face.
const props = defineProps<{ game: Game }>()
const emit = defineEmits<{ end: [] }>()

const SEGMENTS = 14
const POP = 800  // ms a "+2" takes to rise into the counter

const f = computed(() => props.game.hangar.now.value.figures)
const hud = props.game.hud
const flying = computed(() => props.game.phase.value === 'flight')
// what you'll have: what's caught is banked when the flight ends, and then it's in the coins
const coins = computed(() => props.game.state.coins + (flying.value ? hud.sky : 0))
// lit segments, bottom up, and each one's colour from red at the foot to green at the top
const lit = (share: number) => Math.ceil(share * SEGMENTS - 1e-9)
const shade = (i: number) => `hsl(${Math.round(4 + (i / (SEGMENTS - 1)) * 116)} 62% 50%)`
const stages = computed(() => f.value.stages.length)

const pops = ref<{ id: number, n: number, close: boolean }[]>([])
let misses = 0
let next = 0
watch(() => hud.sky, (now, was) => {
	if (now <= was) return
	const id = next++
	pops.value.push({ id: id, n: now - was, close: hud.misses > misses })
	misses = hud.misses
	setTimeout(() => { pops.value = pops.value.filter(p => p.id !== id) }, POP)
})
</script>

<template>
	<div class="hud">
		<div class="height">
			<p class="alt">{{ format.height(hud.alt) }}</p>
			<p class="zone">{{ hud.zone }}</p>
			<p class="speed">{{ format.speed(hud.speed) }}</p>
		</div>

		<button v-if="flying" class="glass clear end" type="button" @click.stop="emit('end')">Press <kbd>Esc</kbd> to return</button>
		<div class="corner">
			<p class="coins">{{ format.coins(coins) }}<span v-for="p in pops" :key="p.id" class="pop"><template v-if="p.close">Close </template>+{{ p.n }}</span></p>
		</div>

		<div class="gauges">
			<div class="gauge">
				<p v-if="stages > 1" class="tag">S{{ hud.stage + 1 }}</p>
				<p v-if="hud.waiting" class="tag next"><kbd>Space</kbd> next stage</p>
				<div class="box column" :class="{ dry: hud.dry > 0 }">
					<i v-for="n in SEGMENTS" :key="n" :style="{ background: SEGMENTS - n < lit(hud.fuel) ? shade(SEGMENTS - n) : undefined }" />
				</div>
				<Glyph of="fuel" class="icon" />
			</div>
			<div v-if="f.boosters && hud.boost > 0" class="gauge">
				<div class="box column thin">
					<i v-for="n in SEGMENTS" :key="n" :class="{ warm: SEGMENTS - n < lit(hud.boost) }" />
				</div>
				<p class="tag">B</p>
			</div>
			<div class="gauge">
				<div class="box column pips">
					<i v-for="n in f.health" :key="n" :class="{ lost: f.health - n + 1 > hud.hull }" />
				</div>
				<Glyph of="hull" class="icon" />
			</div>
			<div v-if="hud.charges !== null && f.bubble" class="gauge">
				<div class="box column bubble">
					<i v-for="n in SEGMENTS" :key="n" :class="{ up: hud.charges > 0, filling: hud.charges === 0 && SEGMENTS - n < lit(hud.charging) }" />
				</div>
				<Glyph of="bubble" class="icon" />
			</div>
			<div v-if="hud.dashes !== null && f.dash" class="gauge">
				<div class="box column jets">
					<i v-for="n in f.dash.dashes" :key="n" :class="{ ready: f.dash.dashes - n < hud.dashes }" :style="f.dash.dashes - n === hud.dashes ? { '--fill': `${hud.recharging * 100}%` } : undefined" />
				</div>
				<Glyph of="jets" class="icon" />
			</div>
			<div v-if="hud.ammo !== null" class="gauge">
				<p class="box shots" :class="{ empty: hud.ammo === 0 }">{{ hud.ammo }}</p>
				<Glyph of="ammo" class="icon" />
			</div>
		</div>

		<div v-if="flying && !game.result.value" class="bottom">
			<div v-if="f.throttle" class="box throttle">
				<i :style="{ width: `${hud.throttle * 100}%` }" />
				<span>{{ Math.round(hud.throttle * 100) }}%</span>
			</div>
			<p class="glass clear keys"><kbd>A</kbd><kbd>D</kbd> steer · <template v-if="f.throttle"><kbd>W</kbd><kbd>S</kbd> throttle</template><template v-else>solids can't throttle</template><template v-if="f.dash"> · <kbd>Q</kbd><kbd>E</kbd> dash</template><template v-if="game.armed.value"> · <kbd>Click</kbd> fire</template> · <kbd>Esc</kbd> return</p>
		</div>
	</div>
</template>

<style scoped>
.hud { position: fixed; top: 0; bottom: 0; left: 0; right: 0; --edge: 52px; pointer-events: none; font-family: var(--pixel); color: #f1ead8; z-index: 4; }
.box { background: #1b2030; border: 2px solid #c8cfdf; box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.55), inset 0 0 0 2px #0c0f18; border-radius: 0; }
p { margin: 0; }
.height { position: absolute; top: 28px; left: 50%; transform: translateX(-50%); text-align: center; text-shadow: 3px 3px 0 #000; }
.alt { font: 400 44px/1 var(--pixel); letter-spacing: 0.02em; }
.zone { margin-top: 8px; font-size: 12px; letter-spacing: 0.14em; color: #c8cfdf; }
.speed { margin-top: 4px; font-size: 11px; color: #8a93a8; }
.corner { position: absolute; top: 28px; right: var(--edge); display: grid; justify-items: end; gap: 10px; }
.coins { position: relative; font: 400 30px/1 var(--pixel); color: var(--coin); text-shadow: 3px 3px 0 #000; }
.pop { position: absolute; white-space: nowrap; right: 0; top: 100%; font-size: 16px; color: var(--coin); animation: pop 0.8s steps(8) forwards; }
@keyframes pop { from { transform: translateY(12px); opacity: 1; } to { transform: translateY(-26px); opacity: 0; } }
.end { position: absolute; top: 28px; left: var(--edge); pointer-events: auto; padding: 7px 10px; font: 11px var(--pixel); color: var(--ink-soft); border: 1px solid var(--rule-strong); border-radius: var(--radius); cursor: pointer; }
.end:hover { color: var(--ink); border-color: var(--accent); background: var(--accent-lo); }
kbd { margin: 0 3px; padding: 0 4px; font: 10px var(--pixel); color: var(--ink-soft); border: 1px solid var(--rule-strong); border-radius: 2px; }
.gauges { position: absolute; left: var(--edge); bottom: 32px; display: flex; gap: 10px; align-items: flex-end; }
.gauge { display: grid; justify-items: center; gap: 6px; }
.column { display: flex; flex-direction: column; gap: 2px; padding: 3px; width: 30px; }
.column i { height: 10px; background: #2b3144; }
.column.thin { width: 18px; }
.column i.warm { background: #e8a04a; }
.column.dry { animation: blink 0.25s steps(2) infinite; }
.pips { width: 26px; }
.pips i { height: 14px; background: #4fbf6a; box-shadow: inset 0 -3px 0 #2f8a48; }
.pips i.lost { background: #3a2226; box-shadow: none; }
.bubble { width: 22px; }
.bubble i.up { background: #8fd0ff; box-shadow: inset 0 -3px 0 #3d8fd6; }
.bubble i.filling { background: #2e5c86; }
.jets { width: 22px; }
.jets i { height: 18px; background: linear-gradient(to top, #2e5c86 var(--fill, 0%), #2b3144 var(--fill, 0%)); }
.jets i.ready { background: #cfe2ff; box-shadow: inset 0 -3px 0 #8fb3e6; }
.shots { padding: 4px 6px; min-width: 30px; text-align: center; font-size: 14px; color: #f2d16b; }
.shots.empty { color: #e0806f; }
.icon { width: 26px; height: 29px; filter: drop-shadow(2px 2px 0 #000); }
.tag { font-size: 11px; color: #c8cfdf; text-shadow: 2px 2px 0 #000; }
.tag.next { color: #ffd27a; white-space: nowrap; animation: blink 0.9s steps(1) infinite; }
.bottom { position: absolute; left: 50%; bottom: 32px; transform: translateX(-50%); display: grid; justify-items: center; gap: 10px; }
.throttle { position: relative; width: 320px; height: 26px; padding: 3px; }
.throttle i { display: block; height: 100%; background: repeating-linear-gradient(90deg, #e8a04a 0 10px, #c27a2a 10px 12px); }
.throttle span { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); font-size: 11px; text-shadow: 2px 2px 0 #000; }
.keys { padding: 7px 12px; font-size: 11px; color: var(--ink-soft); white-space: nowrap; border-radius: var(--radius); }
@keyframes blink { 50% { opacity: 0.35; } }
</style>
