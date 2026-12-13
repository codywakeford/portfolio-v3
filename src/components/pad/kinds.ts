// The kinds of part the drawer holds, and what a socket is called.
import type { Slot } from '../../game/parts'

export const KINDS: { slot: Slot, name: string }[] = [
	{ slot: 'engine', name: 'Engines' },
	{ slot: 'body', name: 'Tanks' },
	{ slot: 'booster', name: 'Boosters' },
	{ slot: 'nose', name: 'Noses' },
	{ slot: 'fins', name: 'Fins' },
	{ slot: 'extra', name: 'Gadgets' },
	{ slot: 'pad', name: 'Pads' },
]

export function socketName(socket: string): string {
	const stage = /^s(\d+)\.(tank|engine)$/.exec(socket)
	if (stage) return `Stage ${Number(stage[1]) + 1} ${stage[2]}`
	if (socket.startsWith('g')) return 'Gadget'
	if (socket === 'stage') return 'New stage'
	return socket[0].toUpperCase() + socket.slice(1)
}
