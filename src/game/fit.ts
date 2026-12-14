// The ship a rocket flies with what's been researched: its frame, each piece swapped for the furthest
// part of that slot owned in the rocket's own research, so buying a nose puts it on. Stages come from
// the furthest rigging (each new one a copy of the top stage), and a researched tank or engine goes in
// every stage. The pad, the fuel and the gadgets are the player's, whatever they fly: the furthest pad
// and fuel owned anywhere, every gadget and everything built round the pad.
import { PARTS, part, type Slot } from './parts'
import { needs, rocket } from './rockets'
import { TREE, depth, home } from './tree'
import type { Owned } from './figures'
import type { Ship } from './ship'

export function fit(id: string, owned: Owned): Ship {
	const frame = rocket(id).ship
	if (!frame) throw new Error(`fit: "${id}" is planned, so it has no ship`)
	const mine = TREE.filter(n => n.id in owned && home(n.id)?.id === id).map(n => n.id)
	const all = TREE.filter(n => n.id in owned).map(n => n.id)

	const tank = furthest('body', mine)
	const engine = furthest('engine', mine)
	const rig = furthest('rig', mine)
	const count = Math.max(frame.stages.length, rig ? part(rig).stats.stages ?? 1 : 1)
	const stages = frame.stages.map(s => ({ tank: tank ?? s.tank, engine: engine ?? s.engine }))
	while (stages.length < count) stages.push({ ...stages[stages.length - 1] })

	return {
		nose: furthest('nose', mine) ?? frame.nose,
		stages: stages,
		boosters: furthest('booster', mine) ?? frame.boosters,
		fins: furthest('fins', mine) ?? frame.fins,
		fuel: furthest('fuel', all) ?? frame.fuel,
		gadgets: PARTS.filter(p => (p.slot === 'extra' || p.slot === 'site') && p.id in owned).map(p => p.id),
		pad: furthest('pad', all) ?? frame.pad,
	}
}

// the parts a rocket comes with when it's bought: those of its frame in its own research. The rest of
// its frame it flies with but doesn't own, so nothing elsewhere in the tree is given away
export function brought(id: string): string[] {
	const frame = rocket(id).ship
	if (!frame) throw new Error(`fit: "${id}" is planned, so it brings nothing`)
	return needs(frame).filter(p => home(p)?.id === id)
}

// the part of a slot furthest up the tree, the later of two as far
function furthest(slot: Slot, ids: string[]): string | null {
	let best: string | null = null
	for (const id of ids) if (part(id).slot === slot && (!best || depth(id) >= depth(best))) best = id
	return best
}
