<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Game } from '../../game'
import { part } from '../../game/parts'
import { capacity, holds, staging, takes } from '../../game/ship'
import type { Slot } from '../../game/parts'
import { height, layout } from '../../world/art'
import { icon } from './icon'
import { socketName } from './kinds'
import type { Hold } from './hold'

// The ship on the pad, as sockets: each piece, the pad, and the empty places a part could go, an
// invisible target over its pixels (the world traces the piece) or a dashed box where nothing is yet.
// Press a part to pick it up; hover a socket with one held and it lights if the part goes there.
// Clicking a socket with nothing held opens its kind's research tree in the sky. A new stage and
// boosters show even before they're researched, locked, so their trees can be found there.
const props = defineProps<{ game: Game, hold: Hold, foot: { x: number, y: number }, ppm: number, deck: number }>()

type Target = { key: string, socket: string, id: string | null, left: number, top: number, width: number, height: number, locked: boolean }

const hangar = props.game.hangar

const targets = computed<Target[]>(() => {
	const { x, y } = props.foot
	const m = props.ppm
	const ship = props.game.state.ship
	const build = hangar.now.value.build
	const owned = props.game.state.owned
	const box = (key: string, socket: string, x0: number, y0: number, w: number, h: number, locked = false): Target =>
		({ key: key, socket: socket, id: holds(ship, socket), left: x + x0 * m, top: y - (y0 + h) * m, width: w * m, height: h * m, locked: locked })

	const out: Target[] = []
	const pieces = layout(build)
	for (const p of pieces) {
		// fins and boosters stand either side of the body
		if (p.slot === 'fins') for (const s of [-1, 1]) out.push(box(`fins${s}`, 'fins', s < 0 ? -p.w : p.w / 4, p.y, p.w * 0.75, p.h))
		else if (p.slot === 'booster') out.push(box(`boosters${Math.sign(p.x)}`, 'boosters', p.x - p.w / 2, p.y, p.w, p.h))
		else out.push(box(p.socket, p.socket, -p.w / 2, p.y, p.w, p.h))
	}
	const first = build.stages[0]
	const engine = pieces.find(p => p.socket === 's0.engine')?.h ?? 2
	if (!ship.fins) for (const s of [-1, 1]) out.push(box(`fins${s}`, 'fins', s < 0 ? -first.d * 1.1 : first.d / 2, engine, first.d * 0.6, 6))
	const boosters = capacity(owned).boosters
	if (!ship.boosters) for (const s of [-1, 1]) out.push(box(`boosters${s}`, 'boosters', s < 0 ? -first.d / 2 - 2.6 : first.d / 2 + 0.6, 0, 2, 8, !boosters))
	// a new stage would go under the nose: offered above it
	const stage = staging(ship, owned)
	if (stage) {
		const top = build.stages.at(-1)?.d ?? 5
		out.push(box('stage', 'stage', -top / 2, height(build) + 1.5, top, 5, stage === 'locked'))
	}
	// the pad: its deck, either side of the rocket, down to the ground
	out.push(box('pad', 'pad', -14, -(props.deck + 1.5), 28, props.deck + 1.5))
	// the pad under everything, the stage halves next, fins and boosters over them: for the pointer
	const layer = (t: Target) => t.socket === 'pad' ? 0 : t.socket.startsWith('s') ? 1 : 2
	return out.sort((a, b) => layer(a) - layer(b))
})

// the gadget mounts: a column of small squares beside the rocket
const mounts = computed(() => {
	const m = props.ppm
	const d = Math.max(...hangar.now.value.build.stages.map(s => s.d))
	return hangar.sockets.value.filter(s => s.startsWith('g')).map((socket, i) => ({
		socket: socket,
		id: holds(props.game.state.ship, socket),
		left: props.foot.x + d * m + 18,
		top: props.foot.y - 10 * m - 60 + i * 38,
	}))
})

const fault = computed(() => hangar.now.value.refusal?.socket ?? null)
const hovered = ref<{ socket: string, id: string | null, top: number, locked: boolean } | null>(null)

const enter = (socket: string, id: string | null, top: number, locked = false) => {
	hovered.value = { socket: socket, id: id, top: top, locked: locked }
	hangar.ui.hover = socket
	if (hangar.accepting(socket)) hangar.ui.over = socket
}
const leave = (socket: string) => {
	hovered.value = null
	if (hangar.ui.hover === socket) hangar.ui.hover = null
	if (hangar.ui.over === socket) hangar.ui.over = null
}
// the kind of research a socket leads to: a new stage, to staging
const kind = (socket: string): Slot => socket === 'stage' ? 'rig' : takes(socket)[0]
// a click lets a held part go here; with nothing held it opens the socket's tree, and narrows the
// drawer to its kind
const click = (socket: string) => {
	if (hangar.ui.held) return props.hold.drop()
	const slot = kind(socket)
	hangar.show(slot)
	if (slot !== 'rig') hangar.ui.kind = slot
}
// a part is picked up by pressing it; an empty socket isn't, and its click is the button's own
const press = (e: PointerEvent, socket: string, id: string | null) => {
	if (id) props.hold.press(e, id, socket, () => click(socket))
}
const state = (socket: string, id: string | null, locked = false) => ({
	empty: !id,
	locked: locked,
	takes: hangar.accepting(socket),
	fault: fault.value === socket,
	held: hangar.ui.held?.from === socket,
})
</script>

<template>
	<div class="rocket">
		<button
			v-for="t in targets" :key="t.key" type="button" class="target"
			:class="[state(t.socket, t.id, t.locked), { stage: t.socket === 'stage' }]"
			:style="{ left: `${t.left}px`, top: `${t.top}px`, width: `${t.width}px`, height: `${t.height}px` }"
			:aria-label="t.id ? `${part(t.id).name}, ${socketName(t.socket)}` : `${socketName(t.socket)}: ${t.locked ? 'research it' : 'empty'}`"
			@pointerenter="enter(t.socket, t.id, t.top + t.height / 2, t.locked)" @pointerleave="leave(t.socket)"
			@pointerdown="press($event, t.socket, t.id)" @click.stop="t.id || click(t.socket)"
		>
			<span v-if="t.socket === 'stage'">{{ t.locked ? 'stage' : '+ stage' }}</span>
		</button>
		<button
			v-for="g in mounts" :key="g.socket" type="button" class="mount"
			:class="state(g.socket, g.id)"
			:style="{ left: `${g.left}px`, top: `${g.top}px` }"
			:aria-label="g.id ? `${part(g.id).name}, a gadget` : 'An empty gadget mount'"
			@pointerenter="enter(g.socket, g.id, g.top + 16)" @pointerleave="leave(g.socket)"
			@pointerdown="press($event, g.socket, g.id)" @click.stop="g.id || click(g.socket)"
		>
			<img v-if="g.id" :src="icon(g.id)" alt="">
			<span v-else>+</span>
		</button>
		<p v-if="hovered && !game.hangar.ui.held" class="tag" :style="{ left: `${foot.x - 64}px`, top: `${hovered.top}px` }">
			<b>{{ hovered.id ? part(hovered.id).name : hovered.locked ? 'Not researched' : 'Empty' }}</b> <i>{{ socketName(hovered.socket) }}</i>
		</p>
	</div>
</template>

<style scoped>
.rocket { position: absolute; inset: 0; pointer-events: none; }
.target, .mount {
	position: absolute;
	padding: 0;
	pointer-events: auto;
	cursor: grab;
	background: transparent;
	border: 1px solid transparent;
	border-radius: var(--radius);
	touch-action: none;
}
.target:focus-visible, .mount:focus-visible { outline: 1px solid var(--accent); }
.empty { border: 1px dashed rgba(255, 255, 255, 0.16); cursor: pointer; }
.locked { border-color: rgba(255, 255, 255, 0.08); color: rgba(255, 255, 255, 0.25); }
.locked:hover { border-color: var(--accent); color: var(--accent); }
.stage { display: grid; place-items: center; font: 10px var(--mono); color: var(--ink-mute); white-space: nowrap; }
.stage span { padding: 0 4px; }
.takes { border: 1px dashed var(--accent); background: rgba(106, 169, 255, 0.08); cursor: copy; }
.takes.stage { color: var(--accent); }
.fault { border: 1px dashed #e8a04a; animation: pulse 0.9s ease-in-out infinite; }
.held { opacity: 0.35; }
@keyframes pulse { 50% { border-color: rgba(232, 160, 74, 0.25); } }
.mount { width: 32px; height: 32px; display: grid; place-items: center; border: 1px dashed rgba(255, 255, 255, 0.18); color: var(--ink-mute); font: 14px var(--mono); }
.mount img { width: 28px; height: 28px; image-rendering: pixelated; }
.tag {
	position: absolute;
	margin: 0;
	transform: translate(-100%, -50%);
	padding: 4px 8px;
	font-size: 12px;
	white-space: nowrap;
	color: var(--ink);
	background: rgba(5, 7, 11, 0.8);
	border: 1px solid var(--rule);
	border-radius: var(--radius);
	pointer-events: none;
}
.tag i { font: 10px var(--mono); font-style: normal; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-mute); margin-left: 4px; }
</style>
