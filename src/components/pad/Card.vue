<script setup lang="ts">
import { computed } from 'vue'
import type { Game } from '../../game'
import { LEVELS, part } from '../../game/parts'
import { isRocket, lineage, rocket } from '../../game/rockets'
import { rivals } from '../../game/tree'
import { changes } from './rows'
import { format } from './format'

// What's under the pointer in the tree, told once beside it: its name and what it does, what it would
// change on the rocket on the pad, and what a click does. A rocket's says how it's played, what it gives
// up and what it's for.
const props = defineProps<{ game: Game, id: string, tap?: boolean }>()
const hangar = props.game.hangar
const offer = computed(() => hangar.offer(props.id))
const of = computed(() => isRocket(props.id) ? { ...rocket(props.id), family: lineage(rocket(props.id).lineage) } : null)
const thing = computed(() => of.value ?? part(props.id))
const color = computed(() => of.value?.family.color ?? '#8fc0ff')
const list = computed(() => !of.value && hangar.preview.value ? changes(hangar.now.value, hangar.preview.value).slice(0, 4) : [])
const level = computed(() => props.game.state.owned[props.id])
const choice = computed(() => offer.value.kind !== 'owned' && offer.value.kind !== 'flying' && rivals(props.id).length > 0)
const fitIt = computed(() => props.tap ? 'Fit it' : 'Click to fit it')
const act = computed(() => {
	const o = offer.value
	if (o.kind === 'flying') return 'On the pad'
	if (o.kind === 'owned') return props.tap ? 'Fly it' : 'Click to fly it'
	if (o.kind === 'max') return o.on ? 'As good as it gets' : fitIt.value
	if (o.kind === 'upgrade') return !o.on ? fitIt.value : o.afford ? `Upgrade for ${format.coins(o.cost)}` : `${format.coins(o.cost - props.game.state.coins)} short of the next level`
	if (o.kind === 'buy') return o.afford ? `Buy for ${format.coins(o.cost)}` : `${format.coins(o.cost - props.game.state.coins)} short of ${format.coins(o.cost)}`
	if (o.kind === 'locked') return `Needs ${o.needs}`
	return `Closed by the ${o.by} until you reach its goal`
})
const can = computed(() => {
	const o = offer.value
	return o.kind === 'owned' || ((o.kind === 'max' || o.kind === 'upgrade') && !o.on) || ((o.kind === 'buy' || o.kind === 'upgrade') && o.afford)
})
</script>

<template>
	<div class="card" :style="{ '--of': color }">
		<p v-if="of" class="family">{{ of.family.name }}</p>
		<p class="name">{{ thing.name }}<i v-if="level !== undefined && !of && part(id).step">{{ level }}/{{ LEVELS }}</i></p>
		<p class="note">{{ thing.note }}</p>
		<template v-if="of && of.family.goal">
			<p class="how">{{ of.family.note }}.</p>
			<p class="how"><b>Gives up</b> {{ of.family.gives.toLowerCase() }}</p>
			<p class="how"><b>For</b> {{ of.family.goal.how.toLowerCase() }}</p>
			<p v-if="choice" class="how quiet">Choosing it closes the other two until you do.</p>
		</template>
		<dl v-if="list.length">
			<template v-for="c in list" :key="c.label"><dt>{{ c.label }}</dt><dd><s>{{ c.now }}</s> <b :class="c.good ? 'good' : 'bad'">{{ c.next }}</b></dd></template>
		</dl>
		<button v-if="tap && can" class="take" type="button" @click="hangar.take(id)">{{ act }}</button>
		<p v-else class="act" :class="{ can: can }">{{ act }}</p>
		<p v-if="(offer.kind === 'max' || offer.kind === 'upgrade') && offer.on && hangar.swappable(id)" class="act off"><button v-if="tap" class="off" type="button" @click="hangar.swap(id)">Take it off</button><template v-else>Right-click to take it off</template></p>
	</div>
</template>

<style scoped>
.card { width: 250px; padding: 11px 13px; text-align: left; background: #0a0d16; border: 2px solid var(--of); box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.55); font-family: var(--pixel); color: var(--ink); }
p { margin: 0; }
.family { font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--of); }
.name { display: flex; justify-content: space-between; gap: 8px; font-size: 14px; line-height: 1.3; }
.name i { font-style: normal; color: var(--of); }
.note, .how { margin-top: 5px; font: 12.5px/1.42 var(--sans); color: #c9cfda; }
.how { margin-top: 4px; }
.how b { font-weight: 600; color: var(--ink); }
.quiet { color: #98a1b1; }
dl { display: grid; grid-template-columns: 1fr auto; gap: 3px 10px; margin: 9px 0 0; padding-top: 8px; border-top: 1px solid var(--rule); font-size: 11px; }
dt { color: #98a1b1; }
dd { margin: 0; text-align: right; }
s { color: #7d8697; text-decoration: none; }
s::after { content: ' ›'; }
dd b { font-weight: 400; }
.good { color: #7fd18b; }
.bad { color: #e0806f; }
.act { margin-top: 9px; font-size: 11px; color: #98a1b1; }
.act.off { margin-top: 3px; color: #7d8697; }
.take { width: 100%; height: 46px; margin-top: 10px; font: 13px var(--pixel); color: #1a1206; background: var(--coin); border: 0; border-radius: var(--radius); }
button.off { padding: 8px 0; font: 11px var(--pixel); color: #98a1b1; background: none; border: 0; text-decoration: underline; }
.act.can { color: var(--coin); }
</style>
