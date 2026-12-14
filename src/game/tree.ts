// The research tree, as data: one tree, every node a part to research or a whole rocket. Rockets are
// its roots and tips. Each rocket stands at the foot of its own research, branches of parts that
// upgrade it, and deep enough down a branch the next rocket is found; which branch finds it decides
// what kind it is (the nose finds the Needle, the airframe the Brute, the boosters the Stack). The
// rockets found in one rocket's research are a choice: owning one closes the others and everything
// over them (`closer`). Up a branch, a part opens the next once it's upgraded to the top. A side node
// hangs off a branch and never leads on. Nodes come parents first.
import { PARTS, LEVELS, part } from './parts'
import { ROCKETS, isRocket, rocket, type Rocket } from './rockets'

export type Node = { id: string, parent: string | null, side: boolean }

const on = (id: string, parent: string | null): Node => ({ id: id, parent: parent, side: false })
const side = (id: string, parent: string): Node => ({ id: id, parent: parent, side: true })

export const TREE: Node[] = [
	on('junk', null),
	// the backyard: everything the junk rocket is, made better, a branch a piece
	on('bucket', 'junk'), on('cone', 'bucket'), on('ogive', 'cone'), on('dart', 'ogive'),
	on('planks', 'junk'), on('alu-fins', 'planks'),
	on('barrel', 'junk'), on('drum', 'barrel'), side('shield', 'drum'), on('boiler', 'drum'), on('aluminium', 'boiler'), on('can', 'aluminium'),
	on('holey-can', 'junk'), on('bell', 'holey-can'), side('magnet', 'bell'), on('composite', 'bell'),
	on('dirt', 'junk'), on('timber', 'dirt'), on('concrete', 'timber'), on('tower', 'concrete'),
	on('fireworks', 'junk'), on('two-step', 'fireworks'),

	// the Needle: less drag, more push
	on('karman', 'dart'),
	on('fibreglass', 'dart'), on('carbon', 'fibreglass'), on('edge', 'carbon'),
	on('hp-solid', 'dart'), on('electron', 'hp-solid'),
	on('carbon-fins', 'dart'), side('radar', 'carbon-fins'),

	// the Brute: plate, and engines that lift it
	on('steel', 'can'), on('armour', 'steel'), on('ironclad', 'armour'),
	on('pressure-fed', 'can'), on('steelship', 'pressure-fed'),
	on('grid-fins', 'can'),

	// the Stack: more burning, longer
	on('srb', 'two-step'),
	on('kerosene', 'two-step'), on('hydrolox', 'kerosene'), on('heavy', 'hydrolox'),
	on('fairing', 'two-step'),
	on('decoupler', 'two-step'), on('third-stage', 'decoupler'), on('moonshot', 'third-stage'),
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

// how many nodes down to the root
export function depth(id: string): number {
	let d = 0
	for (let p = node(id).parent; p; p = node(p).parent) d++
	return d
}

// the other rockets found in the same rocket's research: a choice between them
export function rivals(id: string): Rocket[] {
	const at = home(id)?.id
	if (!at || !isRocket(id)) return []
	return ROCKETS.filter(r => r.id !== id && home(r.id)?.id === at)
}

// the owned rocket that closed this node, or null: on its way down, some rocket's rival is owned
export function closer(id: string, rockets: string[]): Rocket | null {
	for (let n: Node | null = node(id); n; n = n.parent ? node(n.parent) : null) {
		const taken = rivals(n.id).find(r => rockets.includes(r.id))
		if (taken) return taken
	}
	return null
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
for (const id of [...PARTS.map(p => p.id), ...ROCKETS.map(r => r.id)]) if (!BY_ID.has(id)) throw new Error(`tree: "${id}" isn't in it`)
if (TREE[0].parent !== null || !isRocket(TREE[0].id)) throw new Error('tree: its root isn\'t a rocket')
