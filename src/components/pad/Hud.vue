<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Game } from '../../game'
import { format } from './format'
import Glyph from './Glyph.vue'
import Climb from './Climb.vue'
import Calls from './Calls.vue'
import { levels } from '../../world/levels'

// The game's HUD while a rocket flies: the height and the band at the top, coins in gold at the top
// right with each catch popping into them, the way out under them; at the bottom left the fuel (and
// boosters) as segmented gauges and the hull as pips; at the bottom the throttle and the keys. As wide
// as the site and centred on it. The gauges are chunky game pieces; what's read (the keys, the way out)
// is the site's glass, in the game's pixel face.
const props = defineProps<{ game: Game, touch: boolean }>()
const emit = defineEmits<{ end: [] }>()

const SEGMENTS = 14
const moon = levels[0].destination.alt
// on the Moon there's nothing left to fly: the view's left alone
const arrived = computed(() => hud.alt >= moon)
const FAR = 200_000  // m: past here a speed says nothing, and how far's left does
const POP = 800  // ms a "+2" takes to rise into the counter

const f = computed(() => props.game.hangar.now.value.figures)
const hud = props.game.hud
const flying = computed(() => props.game.phase.value === 'flight')
// what you'll have: what's caught is banked when the flight ends, and then it's in the coins
// on a phone there's only room for what this flight has caught
const coins = computed(() => props.touch ? hud.sky : props.game.state.coins + (flying.value ? hud.sky : 0))
// lit segments, bottom up, and each one's colour from red at the foot to green at the top
const lit = (share: number) => Math.ceil(share * SEGMENTS - 1e-9)
const shade = (i: number) => `hsl(${Math.round(4 + (i / (SEGMENTS - 1)) * 116)} 62% 50%)`
const stages = computed(() => f.value.stages.length)

const pops = ref<{ id: number, n: number }[]>([])
let next = 0
watch(() => hud.sky, (now, was) => {
	if (now <= was) return
	const id = next++
	pops.value.push({ id: id, n: now - was })
	setTimeout(() => { pops.value = pops.value.filter(p => p.id !== id) }, POP)
})
</script>

<template>
	<div class="hud" :class="{ touch: touch }">
		<div v-if="!arrived" class="height">
			<p class="alt">{{ format.height(hud.alt) }}</p>
			<p class="zone">{{ hud.zone }}</p>
			<p class="speed">{{ hud.alt > FAR ? `${format.height(moon - hud.alt)} to the Moon` : format.speed(hud.speed) }}</p>
			<div v-if="hud.chain > 0" class="chain"><b>×{{ hud.chain }}</b><span><i :style="{ width: `${hud.left * 100}%` }" /></span></div>
		</div>

		<button v-if="flying" class="glass clear end" type="button" @click.stop="emit('end')"><template v-if="touch">‹ Pad</template><template v-else>Press <kbd>Esc</kbd> to return</template></button>
		<div v-if="!arrived" class="corner">
			<p class="coins">{{ format.coins(coins) }}<span v-for="p in pops" :key="p.id" class="pop">+{{ p.n }}</span></p>
		</div>

		<Climb v-if="flying && !arrived" :game="game" />
		<Calls v-if="!arrived" :game="game" />
		<div v-if="hud.home && flying" class="home">
			<p class="way" :class="{ over: hud.home.over }"><b v-if="!hud.home.over && hud.home.off < 0">◄</b>{{ hud.home.over ? 'Over the pad' : `Pad ${format.height(Math.abs(hud.home.off))}` }}<b v-if="!hud.home.over && hud.home.off > 0">►</b></p>
			<p v-if="hud.home.light" class="burn"><kbd>{{ touch ? '▲' : 'W' }}</kbd> Light the engine</p>
			<p v-else class="fall" :class="{ soft: hud.home.fall <= hud.home.soft }">Falling {{ format.speed(hud.home.fall) }} · touch down under {{ format.speed(hud.home.soft) }}</p>
		</div>
		<p v-if="hud.clean && flying && !touch" class="drop"><kbd>Space</kbd> Drop it now</p>

		<div v-if="!arrived" class="gauges">
			<div class="gauge">
				<p v-if="stages > 1" class="tag">S{{ hud.stage + 1 }}</p>
				<div class="box column" :class="{ dry: hud.dry > 0, clean: hud.clean }">
					<i v-for="n in SEGMENTS" :key="n" :style="{ background: SEGMENTS - n < lit(hud.fuel) ? shade(SEGMENTS - n) : undefined }" />
					<b v-if="hud.window > 0" class="window" :style="{ height: `${hud.window * 100}%` }" />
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

		<div v-if="flying && !arrived && !game.result.value && !touch" class="bottom">
			<div v-if="f.throttle" class="box throttle">
				<i :style="{ width: `${hud.throttle * 100}%` }" />
				<span>{{ Math.round(hud.throttle * 100) }}%</span>
			</div>
			<p class="glass clear keys"><kbd>A</kbd><kbd>D</kbd> steer · <template v-if="f.throttle"><kbd>W</kbd><kbd>S</kbd> throttle</template><template v-else>solids can't throttle</template><template v-if="stages > 1"> · <kbd>Space</kbd> drop a stage as it runs low</template><template v-if="f.dash"> · <kbd>Q</kbd><kbd>E</kbd> dash</template><template v-if="game.armed.value"> · <kbd>Click</kbd> fire</template> · <kbd>M</kbd> sound {{ game.sound.on.value ? 'off' : 'on' }} · <kbd>Esc</kbd> return</p>
		</div>
	</div>
</template>

<style scoped>
.hud { position: fixed; top: 0; bottom: 0; left: 0; right: 0; --edge: 52px; pointer-events: none; font-family: var(--pixel); color: #f1ead8; z-index: 4; }
.box { background: #1b2030; border: 2px solid #c8cfdf; box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.55), inset 0 0 0 2px #0c0f18; border-radius: 0; }
p { margin: 0; }
.height { position: absolute; top: 28px; left: 50%; transform: translateX(-50%); text-align: center; text-shadow: 3px 3px 0 #000; }
.alt { font: 400 44px/1 var(--pixel); letter-spacing: 0.02em; }
.zone { margin-top: 8px; text-shadow: 1px 0 0 #000, -1px 0 0 #000, 0 1px 0 #000, 0 -1px 0 #000, 2px 2px 0 #000; font-size: 12px; letter-spacing: 0.14em; color: #c8cfdf; }
.speed { margin-top: 4px; text-shadow: 1px 0 0 #000, -1px 0 0 #000, 0 1px 0 #000, 0 -1px 0 #000, 2px 2px 0 #000; font-size: 11px; color: #c8cfdf; }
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
.column { position: relative; }
.window { position: absolute; left: -6px; right: -6px; bottom: 0; border: 2px solid #ffd27a; border-bottom: 0; }
.column.clean .window { background: rgba(255, 210, 122, 0.45); animation: blink 0.2s steps(2) infinite; }
.drop { position: absolute; left: 50%; bottom: 128px; transform: translateX(-50%); font: 400 22px var(--pixel); color: #ffd27a; text-shadow: 3px 3px 0 #000; animation: blink 0.24s steps(2) infinite; }
.home { position: absolute; left: 50%; bottom: 150px; transform: translateX(-50%); display: grid; justify-items: center; gap: 8px; text-shadow: 2px 2px 0 #000; white-space: nowrap; }
.way { font-size: 20px; }
.way b { margin: 0 10px; font-weight: 400; color: #ff9a62; }
.way.over, .fall.soft { color: #7fe08a; }
.fall { font-size: 11px; text-shadow: 1px 0 0 #000, -1px 0 0 #000, 0 1px 0 #000, 0 -1px 0 #000, 2px 2px 0 #000; color: #c8cfdf; }
.burn { font-size: 16px; color: #ffd27a; animation: burn 0.5s steps(2) infinite; }
.burn kbd { font-size: 16px; color: #ffd27a; border-color: #ffd27a; }
@keyframes burn { 50% { opacity: 0.45; } }
.drop kbd { font-size: 16px; padding: 2px 8px; color: #ffd27a; border-color: #ffd27a; }
.chain { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 10px; }
.chain b { font: 400 20px/1 var(--pixel); color: #fff2c4; }
.chain span { width: 90px; height: 6px; background: #1b2030; border: 1px solid #c8cfdf; }
.chain i { display: block; height: 100%; background: #ffd27a; }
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
.bottom { position: absolute; left: 50%; bottom: 32px; transform: translateX(-50%); display: grid; justify-items: center; gap: 10px; }
.throttle { position: relative; width: 320px; height: 26px; padding: 3px; }
.throttle i { display: block; height: 100%; background: repeating-linear-gradient(90deg, #e8a04a 0 10px, #c27a2a 10px 12px); }
.throttle span { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); font-size: 11px; text-shadow: 2px 2px 0 #000; }
.keys { padding: 7px 12px; font-size: 11px; color: var(--ink-soft); white-space: nowrap; border-radius: var(--radius); }
@keyframes blink { 50% { opacity: 0.35; } }

/* a phone: the numbers smaller, and the gauges up the left side, where no thumb covers them */
@media (max-width: 900px) {
	.hud { --edge: calc(14px + env(safe-area-inset-left)); --lid: calc(14px + env(safe-area-inset-top)); }
	.height { top: var(--lid); }
	.alt { font-size: 27px; }
	.zone { font-size: 9px; letter-spacing: 0.08em; }
	.corner, .end { top: var(--lid); }
	.end { min-height: 40px; padding: 0 12px; }
	.coins { font-size: 17px; text-shadow: 2px 2px 0 #000; }
	.gauges { bottom: auto; top: calc(var(--lid) + 58px); gap: 6px; align-items: flex-start; }
	.column { width: 20px; gap: 1px; padding: 2px; }
	.column i { height: 7px; }
	.pips i, .jets i { height: 12px; }
	.column.thin { width: 14px; }
	.gauge .icon { width: 16px; height: 18px; }
	.home { bottom: auto; top: 128px; }
	.way { font-size: 16px; }
	.drop { bottom: 200px; }
	.keys { display: none; }
	.throttle { width: 180px; }
}
</style>
