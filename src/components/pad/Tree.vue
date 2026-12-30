<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { Game } from '../../game'
import type { Offer, Which } from '../../game/hangar'
import { isRocket, lineage, rocket } from '../../game/rockets'
import { ROOTS, TREE, home, hub as hubOf, node, rivals } from '../../game/tree'
import { fan, type Spot } from './fan'
import TreeNode from './TreeNode.vue'
import Card from './Card.vue'

// A tree in the sky over the pad: the research of the rocket on the pad, fanned out over it, that
// rocket its hub, and the rockets it finds on the rim; or the pad's own tree, the pad its hub. One rocket's research at a time: the
// rocket it was found by stands under the pad, a click from going back to it and its research.
// Hover a node and its line back to the rocket lights up, a card beside it says what it is and what it
// would change; click to buy it or a level up, or to fly a rocket that's yours.
// which: the rocket's tree or the pad's; x, y: the hub, the middle of the pad rocket; hub: px around it kept clear; foot: where the pad
// rocket stands; roof: the top of the screen, as the pad stands at the foot of the page; width: the
// window's; avoid: the panels' boxes
export type Box = { left: number, top: number, right: number, bottom: number }
// tap: a node's shown by a tap, and taken from its card. free: it's in a space of its own to be dragged
// about, so it's drawn big enough for a thumb, and says how far it reaches from its hub
export type Extent = { left: number, right: number, up: number, down: number }
const props = defineProps<{ game: Game, which: Which, x: number, y: number, hub: number, foot: number, roof: number, width: number, avoid: Box[], tap?: boolean, free?: boolean }>()
// short: px of the tree, at its smallest, above the top of the screen
const emit = defineEmits<{ short: [px: number], reach: [extent: Extent] }>()

const FREE = { fits: 0.9, wide: 0.82 }   // the size it's drawn when it's dragged about: a node's still a thumb across
const LEAST = 0.75   // the smallest the tree is drawn
const ROOF = 24      // px kept clear over the rim
const MARGIN = 16    // px kept from the window's edges and the panels
const HALF = { part: { w: 40, h: 56 }, rocket: { w: 46, h: 82 } }  // px from a node's middle to its box's edges, words included
const PACK = { part: { w: 38, h: 54 }, rocket: { w: 40, h: 70 } }   // and what the fan packs them by: frames and words, no margin
// the fan stops this far short of the horizon on either side: as little as clears the panels
const LOWS = Array.from({ length: 30 }, (_, i) => (6 + i * 2) * Math.PI / 180)
const GATHER = 0.3   // how close to straight up the lines leave the hub: they part on their way out
const UNDER = 58     // px under the pad rocket's foot the rocket before it stands

// what kind of upgrade each branch is, said at its first node
const BRANCH: Record<string, string> = {
	bucket: 'Nose', planks: 'Fins', barrel: 'Body', 'holey-can': 'Engine', fireworks: 'Boosters', timer: 'Computer', powder: 'Fuel', shield: 'Defence', vents: 'Jets', magnet: 'Money',
	rcs: 'Jets', karman: 'Nose', 'hp-solid': 'Engine', polish: 'Slipstream', fibreglass: 'Body', swept: 'Fins', 'fast-board': 'Computer',
	'black-carbon': 'Body', nine: 'Engine', battery: 'Pace', 'carbon-fins': 'Fins', foam: 'Body', hydrolox: 'Engine',
	deflector: 'Defence', ram: 'Nose', steel: 'Body', 'pressure-fed': 'Engine', 'grid-fins': 'Fins', 'iron-ram': 'Nose', 'iron-hull': 'Body',
	stainless: 'Body', 'steel-nose': 'Nose', 'full-flow': 'Engine', flaps: 'Landing',
	scoop: 'Fuel cans', kerosene: 'Engine', srb: 'Boosters', 'hot-ring': 'Staging', 'thin-skin': 'Body', fairing: 'Nose', stubs: 'Fins',
	'great-solids': 'Boosters', core: 'Body', cryo: 'Engine', 'moon-rig': 'Staging', 'moon-tank': 'Body', escape: 'Nose', 'great-five': 'Engine',
	workshop: 'Prices', depot: 'Fuel', timber: 'Pad',
}

const hangar = props.game.hangar
const root = computed(() => props.which === 'pad' ? ROOTS.pad : props.game.state.rocket)
const nodes = computed(() => TREE
	.filter(n => n.id !== root.value && hubOf(n.id) === root.value)
	.map(n => ({ id: n.id, parent: n.parent, side: n.side, rocket: isRocket(n.id) })))
const half = (s: { rocket: boolean }) => HALF[s.rocket ? 'rocket' : 'part']

// how small it must be drawn to fit over the pad and between the window's edges
function fitOf(spots: Spot[]) {
	const tall = props.y - Math.min(...spots.map(s => s.y - half(s).h)) + ROOF
	const wide = Math.max(...spots.map(s => Math.abs(s.x - props.x) + half(s).w))
	const room = Math.min(props.x, props.width - props.x) - MARGIN
	return Math.max(LEAST, Math.min(1, (props.y - props.roof) / tall, room / wide))
}
// whether a node, drawn at that size, lands on a panel
function hits(spots: Spot[], fit: number) {
	return spots.some(s => {
		const x = props.x + (s.x - props.x) * fit
		const y = props.y + (s.y - props.y) * fit
		const w = half(s).w * fit + MARGIN
		const h = half(s).h * fit + MARGIN
		return props.avoid.some(b => x + w > b.left && x - w < b.right && y + h > b.top && y - h < b.bottom)
	})
}
// the widest fan that clears the panels, or the narrowest if none does
const layout = computed(() => {
	if (props.free) return dragged()
	let last = { spots: [] as Spot[], fit: 1 }
	for (const low of LOWS) {
		const spots = fan(nodes.value, root.value, { x: props.x, y: props.y }, props.hub, low, n => PACK[n.rocket ? 'rocket' : 'part'])
		last = { spots: spots, fit: fitOf(spots) }
		if (!hits(spots, last.fit)) break
	}
	return last
})
// the widest fan the screen takes; or, for a tree wider than that however it's spread, the closest-packed,
// a little smaller
function dragged() {
	let first: Spot[] | null = null
	for (const low of LOWS) {
		const spots = fan(nodes.value, root.value, { x: props.x, y: props.y }, props.hub, low, n => PACK[n.rocket ? 'rocket' : 'part'])
		first ??= spots
		const aside = Math.max(...spots.map(s => Math.abs(s.x - props.x) + half(s).w))
		if (aside * FREE.fits <= props.width / 2 - 8) return { spots: spots, fit: FREE.fits }
	}
	return { spots: first ?? [], fit: FREE.wide }
}
const spots = computed(() => layout.value.spots)
const fit = computed(() => layout.value.fit)
const rim = computed(() => Math.min(...spots.value.map(s => s.y - half(s).h)))
watch(() => Math.max(0, (props.y - rim.value + ROOF) * fit.value - (props.y - props.roof)), px => emit('short', px), { immediate: true })
const extent = computed<Extent>(() => ({
	left: Math.max(...spots.value.map(s => props.x - s.x + half(s).w)) * fit.value,
	right: Math.max(...spots.value.map(s => s.x - props.x + half(s).w)) * fit.value,
	up: Math.max(...spots.value.map(s => props.y - s.y + half(s).h)) * fit.value,
	down: Math.max(...spots.value.map(s => s.y - props.y + half(s).h)) * fit.value,
}))
watch(() => Object.values(extent.value).map(Math.round).join(), () => emit('reach', extent.value), { immediate: true })

const owns = (id: string) => isRocket(id) ? props.game.state.rockets.includes(id) : id in props.game.state.owned
const SHOWN: Offer['kind'][] = ['flying', 'owned', 'upgrade', 'max', 'buy']
// how much of a node is known: what's yours or for sale; a step past it, or closed, dimly; further on,
// only its shape
function seen(id: string): 'full' | 'dim' | 'fog' {
	const kind = hangar.offer(id).kind
	if (SHOWN.includes(kind)) return 'full'
	const parent = node(id).parent
	// a rocket's what you're working towards: always there to be seen
	if (isRocket(id)) return 'dim'
	return kind === 'closed' || parent === null || owns(parent) ? 'dim' : 'fog'
}
const color = (id: string) => lineage(isRocket(id) ? rocket(id).lineage : home(id)?.lineage ?? 'trunk').color

// under the pointer, and its line back to the hub
const hovered = ref<string | null>(null)
const lit = computed(() => {
	const chain = new Set<string>()
	for (let id = hovered.value; id && id !== root.value; id = node(id).parent) chain.add(id)
	return chain
})
const at = (id: string) => {
	const found = spots.value.find(s => s.id === id)
	if (!found) throw new Error(`Tree: no spot for "${id}"`)
	return found
}
const out = (angle: number) => ({ x: Math.cos(angle), y: -Math.sin(angle) })
const point = (angle: number, r: number) => ({ x: props.x + out(angle).x * r, y: props.y + out(angle).y * r })
// a line between two places on the fan, as a radial tree draws it: leaving along its own direction and
// arriving along the other's, bending halfway out, so branches part and curve naturally
function curve(a: { angle: number, r: number }, b: { angle: number, r: number }) {
	const mid = (a.r + b.r) / 2
	const p = [point(a.angle, a.r), point(a.angle, mid), point(b.angle, mid), point(b.angle, b.r)]
	return `M ${p[0].x} ${p[0].y} C ${p[1].x} ${p[1].y} ${p[2].x} ${p[2].y} ${p[3].x} ${p[3].y}`
}
// each line, from the node it grows from, or from the hub's edge, gathered nearer straight up, so
// the branches spread out from the rocket rather than leave it like spokes
const links = computed(() => spots.value.map(s => {
	const from = s.parent === root.value || s.parent === null
		? { angle: Math.PI / 2 + (s.angle - Math.PI / 2) * GATHER, r: props.hub }
		: at(s.parent)
	return { id: s.id, d: curve(from, s), kind: hangar.offer(s.id).kind, seen: seen(s.id), lit: lit.value.has(s.id) }
}))
// what else a node needs, beyond what it grows from: a second line in, from that node, lit with it;
// once the node's known at all, so the fog isn't crossed by lines to what can't be seen yet
const joins = computed(() => spots.value.filter(s => seen(s.id) !== 'fog').flatMap(s => node(s.id).also
	.filter(a => spots.value.some(o => o.id === a))
	.map(a => ({ key: `${a}>${s.id}`, id: s.id, d: curve(at(a), s), kind: hangar.offer(s.id).kind, seen: seen(s.id), lit: hovered.value === s.id }))))
// a rocket that's one of a choice: a diamond on the line just under it
const choices = computed(() => spots.value
	.filter(s => s.rocket && rivals(s.id).length > 0 && hangar.offer(s.id).kind !== 'owned')
	.map(s => ({ id: s.id, x: s.x - out(s.angle).x * (half(s).h - 4), y: s.y - out(s.angle).y * (half(s).h - 4) })))

// the rocket whose research found this one, under the pad: back to it
const back = computed(() => props.which === 'rocket' ? home(root.value)?.id ?? null : null)
// the hovered node's card, beside it and clear of the window's edges: over to the side there's more room
const box = ref<HTMLElement | null>(null)
const tall = ref(200)
const CARD = 250
watch([hovered, () => props.game.state.coins], async () => {
	await nextTick()
	tall.value = box.value?.offsetHeight ?? 200
})
const card = computed(() => {
	const id = hovered.value
	const s = id ? spots.value.find(s => s.id === id) : null
	if (!id || (!s && id !== back.value)) return null
	const x = s ? props.x + (s.x - props.x) * fit.value : props.x
	const y = s ? props.y + (s.y - props.y) * fit.value : props.foot + UNDER
	const w = (s ? half(s).w : 30) * fit.value + 12
	const right = x + w + CARD < props.width - MARGIN && x < props.width * 0.62
	return { id: id, fog: s !== null && s !== undefined && seen(id) === 'fog', x: right ? x + w : x - w - CARD, y: Math.min(props.foot + UNDER, Math.max(props.roof + 12, y - tall.value / 2)) }
})

function enter(id: string) {
	hovered.value = id
	hangar.ui.inspect = seen(id) === 'fog' ? null : { kind: isRocket(id) ? 'rocket' : 'part', id: id }
}
// what's been taken may be the hub now, or gone from the fan: nothing's looked at then
watch(root, () => {
	hovered.value = null
	hangar.ui.inspect = null
})
function leave() {
	if (props.tap) return
	hovered.value = null
	hangar.ui.inspect = null
}
</script>

<template>
	<div class="tree">
		<div class="fan" :style="{ transform: `scale(${fit})`, transformOrigin: `${x}px ${y}px` }">
			<svg class="lines" aria-hidden="true">
				<path
					v-for="l in links" :key="l.id" :d="l.d" fill="none"
					:stroke="color(l.id)" :class="[l.kind, l.seen, { lit: l.lit }]"
				/>
				<path
					v-for="j in joins" :key="j.key" :d="j.d" fill="none"
					:stroke="color(j.id)" :class="['join', j.kind, j.seen, { lit: j.lit }]"
				/>
				<rect
					v-for="c in choices" :key="c.id" class="choice" width="9" height="9"
					:x="c.x - 4.5" :y="c.y - 4.5" :transform="`rotate(45 ${c.x} ${c.y})`"
				/>
			</svg>
			<TreeNode
				v-for="s in spots" :id="s.id" :key="s.id" :game="game" :rocket="s.rocket" :side="s.side" :x="s.x" :y="s.y"
				:seen="seen(s.id)" :color="color(s.id)" :lit="lit.has(s.id)" :branch="BRANCH[s.id] ?? null" :tap="tap" :chosen="tap && hovered === s.id"
				@enter="enter" @leave="leave" @take="hangar.take"
			/>
		</div>
		<div v-if="card" ref="box" class="beside" :class="{ tap: tap, free: free }" :style="free ? undefined : { left: `${card.x}px`, top: `${card.y}px` }" @click.stop>
			<p v-if="card.fog" class="fogged">Research further to find it</p>
			<Card v-else :game="game" :id="card.id" :tap="tap" />
		</div>
		<div v-if="back" class="back" :class="{ under: free }" :style="{ left: `${x}px`, top: `${foot + UNDER}px` }">
			<TreeNode
				:id="back" :game="game" :rocket="true" :side="false" :x="0" :y="0" seen="full" :color="color(back)" :lit="false" :small="true" :tap="tap"
				@enter="enter" @leave="leave" @take="hangar.take"
			/>
			<i class="hint">‹ Back to the {{ hangar.name(back) }}</i>
		</div>
	</div>
</template>

<style scoped>
.tree { position: absolute; inset: 0; pointer-events: none; font-family: var(--pixel); }
.lines { filter: drop-shadow(0 0 1px #0a0716) drop-shadow(0 1px 0 rgba(10, 7, 22, 0.7)); position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
path { stroke-width: 2; opacity: 0.6; transition: opacity 0.12s, stroke-width 0.12s; }
path.dim { stroke-dasharray: 4 5; opacity: 0.5; }
path.fog { stroke-dasharray: 2 6; opacity: 0.4; stroke: #e9e4f2; }
path.max, path.upgrade, path.owned { opacity: 0.95; stroke-width: 2.5; }
path.closed { stroke: var(--ink-mute); }
path.join { stroke-dasharray: 6 3; }
path.lit { stroke-width: 2.5; opacity: 1; stroke-dasharray: none; }
.choice { fill: #0b0f18; stroke: var(--ink-soft); stroke-width: 1.5; }
.fan { position: absolute; inset: 0; }
.back { position: absolute; }
.under .hint { left: 0 !important; top: 58px !important; transform: translateX(-50%); }
.hint { position: absolute; left: 34px; top: -6px; font-style: normal; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-mute); white-space: nowrap; }
.beside { position: absolute; z-index: 3; }
.beside.tap { pointer-events: auto; }
/* dragged about, the card stays at the screen's foot */
.beside.free { position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); display: grid; justify-items: center; }
.fogged { width: max-content; margin: 0; padding: 4px 8px; font-size: 11px; color: var(--ink-soft); background: #0a0d16; border: 1px solid var(--rule-strong); }
</style>
