// The research trees, as data: the rockets' and the pad's, every node a part to research or a whole
// rocket. Rockets are the roots and tips of theirs. Each rocket stands at the foot of its own research,
// branches of parts that upgrade it; a few nodes up, each branch splits, and the tip of a split is where
// the next rocket is found, so the kind of research decides the kind of rocket (fins find the Dart,
// plating the Brute, staging the Stack). The rockets found in one rocket's research are a choice:
// owning one closes the others and everything over them (`closer`). Up a branch, a part opens the next
// once it's upgraded to the top. A side node hangs off a branch and never leads on. A node can need
// more than the one it grows from (`also`): the Dart is found past swept fins, but only with the
// needle spike too, so a rocket can sit where two branches meet. The pad's tree,
// at the tower, has the pad as its root and no rockets: the pad is the player's, whatever they fly.
// Nodes come parents first.
import { PARTS, LEVELS, part } from './parts'
import { ROCKETS, isRocket, rocket, type Rocket } from './rockets'

// parent: what it grows from, where it's drawn; also: what else must be done before it opens
export type Node = { id: string, parent: string | null, side: boolean, also: string[] }

const on = (id: string, parent: string | null, ...also: string[]): Node => ({ id: id, parent: parent, side: false, also: also })
const side = (id: string, parent: string): Node => ({ id: id, parent: parent, side: true, also: [] })

export const ROOTS = { rocket: 'junk', pad: 'dirt' } as const

export const TREE: Node[] = [
	on('junk', null),
	// the backyard: a branch for each thing the junk rocket is or could carry, each splitting towards
	// two kinds of rocket
	on('bucket', 'junk'), on('cone', 'bucket'), on('ogive', 'cone'),
	on('spike', 'ogive'), on('ram', 'ogive'),

	on('planks', 'junk'), on('alu-fins', 'planks'),
	on('swept', 'alu-fins'), on('dart', 'swept', 'spike'),
	on('grid-fins', 'alu-fins'),

	on('barrel', 'junk'), on('drum', 'barrel'), side('repair', 'drum'), on('boiler', 'drum'),
	on('plating', 'boiler'), on('can', 'plating', 'composite'),
	on('aluminium', 'boiler'),

	on('holey-can', 'junk'), on('bell', 'holey-can'),
	on('cluster', 'bell'), on('swarm', 'cluster'),
	on('composite', 'bell'), on('thumper', 'composite'),

	on('fireworks', 'junk'), on('bundles', 'fireworks'), side('kick', 'bundles'),
	on('decoupler', 'bundles'), on('two-step', 'decoupler', 'aluminium'),
	on('pairs', 'bundles'),

	on('timer', 'junk'), side('radar', 'timer'), on('board', 'timer'), side('gyro', 'board'), on('fast-board', 'board'),
	on('autopilot', 'fast-board'), on('drone', 'autopilot', 'cold-gas'),

	on('powder', 'junk'), side('cans', 'powder'), on('cast', 'powder'), side('scoop', 'cast'),
	on('apcp', 'cast'), on('torch', 'apcp'),
	on('ethanol', 'cast'), on('cruiser', 'ethanol'),
	side('hypergolic', 'ethanol'), on('methane', 'ethanol'),

	on('shield', 'junk'), on('springs', 'shield'), side('deflector', 'springs'),
	on('turret', 'springs'), on('gunship', 'turret', 'plating'),
	on('bubble', 'springs'),

	on('vents', 'junk'), on('cold-gas', 'vents'),
	on('rcs', 'cold-gas'), on('skipper', 'rcs', 'swept'),
	on('wheel', 'cold-gas'),

	on('magnet', 'junk'), on('decals', 'magnet'), side('salvage', 'decals'),
	on('cargo', 'decals'), on('hauler', 'cargo', 'boiler'),
	on('insurance', 'decals'),

	// the Needle: less drag, more push
	on('karman', 'dart'),
	on('fibreglass', 'dart'), on('carbon', 'fibreglass'), on('edge', 'carbon'),
	on('hp-solid', 'dart'), on('electron', 'hp-solid'),
	// the Black needle: steering by fire
	on('nine', 'electron'), on('vanes', 'nine'), on('black-carbon', 'electron'),
	on('carbon-fins', 'dart'),

	// the Brute: plate, and engines that lift it
	on('steel', 'can'), on('armour', 'steel'), on('ironclad', 'armour'),
	// the Ironclad: through, not round
	on('iron-ram', 'ironclad'), on('iron-hull', 'ironclad'), on('reactive', 'iron-hull'),
	on('pressure-fed', 'can'), on('steelship', 'pressure-fed'),
	// the Steel ship: there and back
	on('stainless', 'steelship'), on('full-flow', 'stainless'), on('flaps', 'steelship'), on('tiles', 'flaps'),

	// the Stack: more burning, longer
	on('srb', 'two-step'),
	on('kerosene', 'two-step'), on('hydrolox', 'kerosene'), on('heavy', 'hydrolox'),
	on('fairing', 'two-step'),
	// the Heavy: past chemistry
	on('nerva', 'heavy'), on('fusion', 'nerva'), on('antimatter', 'fusion'),
	on('third-stage', 'two-step'), on('moonshot', 'third-stage'),
	// the Moonshot: staged by hand, and the Moon to come
	on('moon-rig', 'moonshot'), on('moon-tank', 'moonshot'), on('lander', 'moon-tank'),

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
for (const n of TREE) if (n.parent === null && !Object.values(ROOTS).some(r => r === n.id)) throw new Error(`tree: "${n.id}" is a root, and not one of the roots`)
