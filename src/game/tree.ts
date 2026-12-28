// The research trees, as data: the rockets' and the pad's, every node a part to research or a whole
// rocket. Each rocket stands at the foot of its own research, branches of parts that upgrade it, and at
// the tips of some the next rockets are found. The backyard finds three, one of each family, and they're
// a choice: owning one closes the others (`closer`) until its family's goal is reached, which opens them
// again. Up a branch, a part opens the next once it's upgraded to the top. A side node hangs off a branch
// and never leads on. A node can need more than the one it grows from (`also`): the Dart is found past
// aluminium fins, but only with the ogive too. The pad's tree, at the tower, has the pad as its root and
// no rockets: the pad is the player's, whatever they fly. Nodes come parents first.
import { PARTS, LEVELS, part } from './parts'
import { ROCKETS, isRocket, lineage, rocket, type Rocket } from './rockets'

// parent: what it grows from, where it's drawn; also: what else must be done before it opens
export type Node = { id: string, parent: string | null, side: boolean, also: string[] }

const on = (id: string, parent: string | null, ...also: string[]): Node => ({ id: id, parent: parent, side: false, also: also })
const side = (id: string, parent: string): Node => ({ id: id, parent: parent, side: true, also: [] })

export const ROOTS = { rocket: 'junk', pad: 'dirt' } as const

export const TREE: Node[] = [
	// the backyard: a branch for each thing a rocket is or carries
	on('junk', null),
	on('powder', 'junk'), side('cans', 'powder'), on('cast', 'powder'),
	on('bucket', 'junk'), on('cone', 'bucket'), on('ogive', 'cone'),
	on('planks', 'junk'), on('alu-fins', 'planks'), on('dart', 'alu-fins', 'ogive'),
	on('timer', 'junk'), side('radar', 'timer'), on('board', 'timer'),
	on('holey-can', 'junk'), on('bell', 'holey-can'), on('composite', 'bell'),
	on('shield', 'junk'), on('springs', 'shield'), on('can', 'springs', 'boiler'),
	on('barrel', 'junk'), on('drum', 'barrel'), on('boiler', 'drum'), on('aluminium', 'boiler'),
	on('fireworks', 'junk'), on('bundles', 'fireworks'), on('decoupler', 'bundles'), on('two-step', 'decoupler', 'aluminium'),
	on('vents', 'junk'), on('cold-gas', 'vents'),
	on('magnet', 'junk'), on('decals', 'magnet'), side('insurance', 'decals'),

	// the Needle: less drag, more push, closer
	on('rcs', 'dart'), on('wheel', 'rcs'),
	on('karman', 'dart'), on('spike', 'karman'),
	on('hp-solid', 'dart'), side('apcp', 'hp-solid'), on('electron', 'hp-solid'),
	on('polish', 'dart'),
	on('fibreglass', 'dart'), on('edge', 'fibreglass', 'swept'),
	on('swept', 'dart'),
	on('fast-board', 'dart'), side('gyro', 'fast-board'),
	on('black-carbon', 'electron'), on('nine', 'electron'), on('vanes', 'nine'), on('battery', 'electron'),
	on('carbon-fins', 'edge'), on('foam', 'edge'), on('chill', 'foam'), on('hydrolox', 'edge'), on('aerospike', 'hydrolox'),

	// the Brute: plate, a ram, and engines that lift them
	on('deflector', 'can'), on('turret', 'deflector'), on('bubble', 'turret'),
	on('ram', 'can'), side('bolts', 'ram'), on('ironclad', 'ram', 'steel'),
	on('steel', 'can'), on('armour', 'steel'),
	on('pressure-fed', 'can'), side('ethanol', 'pressure-fed'), on('steelship', 'pressure-fed', 'grid-fins'),
	on('grid-fins', 'can'),
	on('iron-ram', 'ironclad'), on('shock', 'iron-ram'), on('iron-hull', 'ironclad'), on('reactive', 'iron-hull'),
	on('stainless', 'steelship'), on('tiles', 'stainless'), on('steel-nose', 'steelship'), on('full-flow', 'steelship'), on('flaps', 'steelship'), on('legs', 'flaps'),

	// the Stack: more burning, longer, and the drop between
	on('scoop', 'two-step'),
	on('kerosene', 'two-step'), side('hypergolic', 'kerosene'), on('heavy', 'kerosene', 'srb'),
	on('srb', 'two-step'),
	on('hot-ring', 'two-step'),
	on('thin-skin', 'two-step'), on('third-stage', 'thin-skin'), on('moonshot', 'third-stage', 'fairing'),
	on('fairing', 'two-step'),
	on('stubs', 'two-step'),
	on('great-solids', 'heavy'), on('core', 'heavy'), on('cryo', 'heavy'), on('nerva', 'cryo'), on('fusion', 'nerva'), on('antimatter', 'fusion'),
	on('moon-rig', 'moonshot'), on('moon-tank', 'moonshot'), on('escape', 'moonshot'), on('great-five', 'moonshot'), on('restart', 'great-five'),

	// the pad, and what's built round it
	on('dirt', null), on('timber', 'dirt'), side('workshop', 'timber'),
	on('concrete', 'timber'), side('depot', 'concrete'),
	on('tower', 'concrete'),
]

const BY_ID = new Map(TREE.map(n => [n.id, n]))

export function node(id: string): Node {
	const found = BY_ID.get(id)
	if (!found) throw new Error(`tree: no node "${id}"`)
	return found
}

export const children = (id: string) => TREE.filter(n => n.parent === id)

// the rocket whose research a node is: the nearest rocket under it, or null for the root
export function home(id: string): Rocket | null {
	for (let p = node(id).parent; p; p = node(p).parent) if (isRocket(p)) return rocket(p)
	return null
}

// the node whose fan a node is drawn in: the rocket whose research it is, or the root of its tree
export function hub(id: string): string {
	let p = node(id).parent
	for (; p; p = node(p).parent) if (isRocket(p) || node(p).parent === null) return p
	return id
}

// how many nodes down to the root
export function depth(id: string): number {
	let d = 0
	for (let p = node(id).parent; p; p = node(p).parent) d++
	return d
}

// the rockets of other families found in the same rocket's research: a choice between them
export function rivals(id: string): Rocket[] {
	const at = home(id)?.id
	if (!at || !isRocket(id)) return []
	return ROCKETS.filter(r => r.lineage !== rocket(id).lineage && home(r.id)?.id === at)
}

// the owned rocket that closed this node, or null: on its way down, some rocket's rival is owned, and
// its family's goal (goals: those reached) isn't reached yet
export function closer(id: string, rockets: string[], goals: string[]): Rocket | null {
	for (let n: Node | null = node(id); n; n = n.parent ? node(n.parent) : null) {
		if (rockets.includes(n.id)) continue
		const taken = rivals(n.id).find(r => rockets.includes(r.id) && !goals.includes(lineage(r.lineage).goal?.id ?? ''))
		if (taken) return taken
	}
	return null
}

// everything a node needs done before it opens: what it grows from, and what else
export const needs = (id: string): string[] => {
	const n = node(id)
	return n.parent === null ? n.also : [n.parent, ...n.also]
}

// whether a node opens what's over it: a rocket, once it's yours; a part, once it's yours and at the
// top of its levels
export function done(id: string, owned: Record<string, number>, rockets: string[]): boolean {
	if (isRocket(id)) return rockets.includes(id)
	const level = owned[id]
	return level !== undefined && (!part(id).step || level >= LEVELS)
}

// every part and rocket in it once, each after its parent: checked as the game loads
for (const [i, n] of TREE.entries()) {
	if (n.parent && !TREE.slice(0, i).some(p => p.id === n.parent)) throw new Error(`tree: "${n.id}" comes before its parent "${n.parent}"`)
	if (TREE.findIndex(m => m.id === n.id) !== i) throw new Error(`tree: "${n.id}" is in it twice`)
	if (!isRocket(n.id)) part(n.id)
	if (n.side && isRocket(n.id)) throw new Error(`tree: the rocket "${n.id}" is a side node`)
}
// what else a node needs is in the same fan, so its line can be drawn, and never needs it back
for (const n of TREE) for (const a of n.also) {
	if (!BY_ID.has(a)) throw new Error(`tree: "${n.id}" also needs "${a}", which isn't in it`)
	if (hub(a) !== hub(n.id)) throw new Error(`tree: "${n.id}" also needs "${a}", which is in another fan`)
	const seen = new Set<string>()
	const stack = [a]
	for (let at = stack.pop(); at !== undefined; at = stack.pop()) {
		if (at === n.id) throw new Error(`tree: "${n.id}" also needs "${a}", which needs it`)
		if (!seen.has(at)) { seen.add(at); stack.push(...needs(at)) }
	}
}
for (const id of [...PARTS.map(p => p.id), ...ROCKETS.map(r => r.id)]) if (!BY_ID.has(id)) throw new Error(`tree: "${id}" isn't in it`)
if (node(ROOTS.rocket).parent !== null || !isRocket(ROOTS.rocket)) throw new Error('tree: the rockets\' root isn\'t a rocket at the root')
if (node(ROOTS.pad).parent !== null || part(ROOTS.pad).slot !== 'pad') throw new Error('tree: the pad\'s root isn\'t a pad at the root')
// the root isn't drawn, so it can't be upgraded: with levels to it, nothing past it would ever open
if (part(ROOTS.pad).step) throw new Error('tree: the pad\'s root has levels, and no node to buy them at')
for (const n of TREE) if (n.parent === null && !Object.values(ROOTS).some(r => r === n.id)) throw new Error(`tree: "${n.id}" is a root, and not one of the roots`)
