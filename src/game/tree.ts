// The research trees, as data: the rockets' and the pad's, every node a part to research or a whole
// rocket. Rockets are the roots and tips of theirs. Each rocket stands at the foot of its own research,
// branches of parts that upgrade it; a few nodes up, each branch splits, and the tip of a split is where
// the next rocket is found, so the kind of research decides the kind of rocket (fins find the Dart,
// plating the Brute, staging the Stack). The rockets found in one rocket's research are a choice:
// owning one closes the others and everything over them (`closer`). Up a branch, a part opens the next
// once it's upgraded to the top. A side node hangs off a branch and never leads on. The pad's tree,
// at the tower, has the pad as its root and no rockets: the pad is the player's, whatever they fly.
// Nodes come parents first.
import { PARTS, LEVELS, part } from './parts'
import { ROCKETS, isRocket, rocket, type Rocket } from './rockets'

export type Node = { id: string, parent: string | null, side: boolean }

const on = (id: string, parent: string | null): Node => ({ id: id, parent: parent, side: false })
const side = (id: string, parent: string): Node => ({ id: id, parent: parent, side: true })

export const ROOTS = { rocket: 'junk', pad: 'dirt' } as const

export const TREE: Node[] = [
	on('junk', null),
	// the backyard: a branch for each thing the junk rocket is or could carry, each splitting towards
	// two kinds of rocket
	on('bucket', 'junk'), on('cone', 'bucket'), on('ogive', 'cone'),
	on('spike', 'ogive'), on('ram', 'ogive'),

	on('planks', 'junk'), on('alu-fins', 'planks'),
	on('swept', 'alu-fins'), on('dart', 'swept'),
	on('grid-fins', 'alu-fins'),

	on('barrel', 'junk'), on('drum', 'barrel'), side('repair', 'drum'), on('boiler', 'drum'),
	on('plating', 'boiler'), on('can', 'plating'),
	on('aluminium', 'boiler'),

	on('holey-can', 'junk'), on('bell', 'holey-can'),
	on('cluster', 'bell'), on('swarm', 'cluster'),
	on('composite', 'bell'), on('thumper', 'composite'),

	on('fireworks', 'junk'), on('bundles', 'fireworks'), side('kick', 'bundles'),
	on('decoupler', 'bundles'), on('two-step', 'decoupler'),
	on('pairs', 'bundles'),

	on('timer', 'junk'), on('board', 'timer'), side('gyro', 'board'), on('fast-board', 'board'),
	on('autopilot', 'fast-board'), on('drone', 'autopilot'),
	on('radar', 'fast-board'),

	on('powder', 'junk'), side('cans', 'powder'), on('cast', 'powder'), side('scoop', 'cast'),
	on('apcp', 'cast'), on('torch', 'apcp'),
	on('ethanol', 'cast'), on('cruiser', 'ethanol'),

	on('shield', 'junk'), on('springs', 'shield'), side('deflector', 'springs'),
	on('turret', 'springs'), on('gunship', 'turret'),
	on('bubble', 'springs'),

	on('vents', 'junk'), on('cold-gas', 'vents'),
	on('rcs', 'cold-gas'), on('skipper', 'rcs'),
	on('wheel', 'cold-gas'),

	on('magnet', 'junk'), on('decals', 'magnet'), side('salvage', 'decals'),
	on('cargo', 'decals'), on('hauler', 'cargo'),
	on('insurance', 'decals'),

	// the Needle: less drag, more push
	on('karman', 'dart'),
	on('fibreglass', 'dart'), on('carbon', 'fibreglass'), on('edge', 'carbon'),
	on('hp-solid', 'dart'), on('electron', 'hp-solid'),
	on('carbon-fins', 'dart'),

	// the Brute: plate, and engines that lift it
	on('steel', 'can'), on('armour', 'steel'), on('ironclad', 'armour'),
	on('pressure-fed', 'can'), on('steelship', 'pressure-fed'),

	// the Stack: more burning, longer
	on('srb', 'two-step'),
	on('kerosene', 'two-step'), on('hydrolox', 'kerosene'), on('heavy', 'hydrolox'),
	on('fairing', 'two-step'),
	on('third-stage', 'two-step'), on('moonshot', 'third-stage'),

	// the pad, and what's built round it
	on('dirt', null), on('timber', 'dirt'), side('workshop', 'timber'),
	on('concrete', 'timber'), side('depot', 'concrete'), side('trench', 'concrete'),
	on('tower', 'concrete'), side('comms', 'tower'),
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
if (node(ROOTS.rocket).parent !== null || !isRocket(ROOTS.rocket)) throw new Error('tree: the rockets\' root isn\'t a rocket at the root')
if (node(ROOTS.pad).parent !== null || part(ROOTS.pad).slot !== 'pad') throw new Error('tree: the pad\'s root isn\'t a pad at the root')
for (const n of TREE) if (n.parent === null && !Object.values(ROOTS).some(r => r === n.id)) throw new Error(`tree: "${n.id}" is a root, and not one of the roots`)
