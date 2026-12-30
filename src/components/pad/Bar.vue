<script setup lang="ts">
import { computed, ref } from 'vue'
import { LENT, type Game } from '../../game'
import type { Which } from '../../game/hangar'
import { rocket } from '../../game/rockets'
import { format } from './format'
import Glyph from './Glyph.vue'
import Medals from './Medals.vue'
import Stats from './Stats.vue'

// The pad on a phone: one bar under the rocket, with what you have, the way into its upgrades, and the
// launch under the thumb. The rocket's figures and the switches are a sheet that opens over it.
const props = defineProps<{ game: Game, touch: boolean, tilting: boolean, trouble: string | null }>()
const emit = defineEmits<{ launch: [], open: [which: Which], tilt: [] }>()
const hangar = props.game.hangar
const refusal = computed(() => hangar.now.value.refusal)
const lent = computed(() => hangar.loan.value !== null)
const more = ref(false)
// something for sale that can be paid for now
const news = computed(() => !lent.value && hangar.bargains.value > 0)
const sound = () => props.game.sound.toggle(localStorage)
</script>

<template>
	<section class="bar glass clear" @click.stop>
		<div class="top">
			<p class="coins"><Glyph of="coins" class="coin" />{{ format.coins(game.state.coins) }}</p>
			<p class="best">Best <b>{{ format.height(game.state.best) }}</b></p>
			<button class="small" type="button" :aria-expanded="more" @click="more = true">{{ rocket(hangar.flying.value).name }} ›</button>
		</div>
		<div class="main">
			<button v-if="lent" class="up" type="button" @click="game.handBack()">Hand it back</button>
			<button v-else class="up" type="button" @click="emit('open', 'rocket')">Upgrade<i v-if="news" class="dot" /></button>
			<button class="launch" type="button" :disabled="refusal !== null" @click="emit('launch')">{{ refusal ? refusal.reason : 'Launch' }}</button>
		</div>
		<button v-if="!lent && !game.state.rockets.includes(LENT)" class="lend" type="button" @click="game.borrow()">{{ game.state.borrowed ? 'Borrow the Moonshot' : 'Two minutes? Fly the big one' }}</button>
	</section>

	<Teleport to="body">
		<div v-if="more" class="over" @click.self="more = false">
			<section class="sheet" role="dialog" aria-label="Your rocket">
				<Stats :game="game" :bare="true" />
				<Medals :game="game" />
				<div class="switches">
					<button type="button" :aria-pressed="game.sound.on.value" @click="sound">Sound <b>{{ game.sound.on.value ? 'on' : 'off' }}</b></button>
					<button v-if="touch" type="button" @click="emit('tilt')">Steer by <b>{{ tilting ? 'tilt' : 'thumb' }}</b></button>
				</div>
				<p v-if="trouble" class="trouble">{{ trouble }}</p>
				<button class="done" type="button" @click="more = false">Done</button>
			</section>
		</div>
	</Teleport>
</template>

<style scoped>
.bar { width: 100%; max-width: 440px; margin: 0 auto; padding: 10px 12px; border-radius: var(--radius); font-family: var(--pixel); }
p { margin: 0; }
button { font-family: var(--pixel); touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.top { display: flex; align-items: center; gap: 12px; white-space: nowrap; }
.coins { display: flex; align-items: center; gap: 7px; font: 400 19px/1 var(--pixel); color: var(--coin); text-shadow: 2px 2px 0 #000; }
.coin { width: 16px; height: 18px; }
.best { font-size: 10.5px; color: var(--ink-mute); }
.best b { font-weight: 400; color: var(--ink); }
.small { min-width: 0; min-height: 32px; margin-left: auto; padding: 0; overflow: hidden; text-overflow: ellipsis; font-size: 11px; color: var(--ink-soft); background: none; border: 0; }
.main { display: grid; grid-template-columns: 1fr 1.5fr; gap: 8px; margin-top: 6px; }
.main button { position: relative; height: 46px; padding: 0 8px; font-size: 13px; color: var(--ink); border-radius: var(--radius); overflow: hidden; text-overflow: ellipsis; }
.up { background: rgba(8, 11, 18, 0.5); border: 1px solid var(--rule-strong); }
.dot { position: absolute; right: 8px; top: 8px; width: 7px; height: 7px; background: var(--coin); }
.main .launch { font-size: 15px; background: rgba(47, 111, 214, 0.55); border: 1px solid var(--accent); }
.main .launch:disabled { font-size: 10px; color: #e8a04a; background: none; border-color: rgba(232, 160, 74, 0.5); }
.main button:active { filter: brightness(1.4); }
.lend { width: 100%; height: 34px; margin-top: 4px; font-size: 11px; color: var(--coin); background: none; border: 0; }

.over { position: fixed; inset: 0; z-index: 20; display: flex; align-items: flex-end; justify-content: center; background: rgba(3, 5, 10, 0.6); }
.sheet { width: 100%; max-width: 480px; max-height: 88%; overflow: auto; overscroll-behavior: contain; padding: 18px 20px calc(18px + env(safe-area-inset-bottom)); background: #0a0d16; border-top: 1px solid var(--rule-strong); font-family: var(--pixel); }
.switches { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; margin-top: 16px; }
.switches button, .done { height: 44px; font-size: 11px; color: var(--ink-soft); background: none; border: 1px solid var(--rule-strong); border-radius: var(--radius); }
.switches b { font-weight: 400; color: var(--accent); }
.trouble { margin-top: 10px; font: 13px/1.4 var(--sans); color: #e8a04a; }
.done { width: 100%; margin-top: 8px; color: var(--ink); }
</style>
