// The kinds of part, as the drawer and the research name them, and what a socket is called.
import type { Slot } from '../../game/parts'

export const KINDS: { slot: Slot, name: string, research: boolean }[] = [
	{ slot: 'engine', name: 'Engines', research: false },
	{ slot: 'body', name: 'Tanks', research: false },
	{ slot: 'booster', name: 'Boosters', research: false },
	{ slot: 'nose', name: 'Noses', research: false },
	{ slot: 'fins', name: 'Fins', research: false },
	{ slot: 'extra', name: 'Gadgets', research: false },
	{ slot: 'pad', name: 'Pads', research: false },
	// staging is only researched: it gives the ship sockets, and isn't fitted
	{ slot: 'rig', name: 'Staging', research: true },
]

export function socketName(socket: string): string {
	const stage = /^s(\d+)\.(tank|engine)$/.exec(socket)
	if (stage) return `Stage ${Number(stage[1]) + 1} ${stage[2]}`
	if (socket.startsWith('g')) return 'Gadget'
	if (socket === 'stage') return 'New stage'
	return socket[0].toUpperCase() + socket.slice(1)
}
