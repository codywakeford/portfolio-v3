// What a good flight is paid for besides height, and thrown forward by. A Needle slips past things: near
// misses close together chain, each worth more than the last. A Brute smashes through them, a combo the
// same way. And any rocket with a stage to drop that lets it go in its last moments of fuel gets a clean
// staging, the hardest kick of the three. A chain dies if it's left too long, or something gets through.
import type { Figures } from '../figures'
import type { Trick } from '../rockets'

// surge: the share more pace it throws in, and `more` for each link of the chain; hold: s a chain waits
const RULES: Record<Trick, { surge: number, more: number, hold: number, name: string }> = {
	slip: { surge: 0.1, more: 0.03, hold: 4, name: 'Slipstream' },
	smash: { surge: 0.09, more: 0.015, hold: 5, name: 'Smash' },
	stage: { surge: 0.34, more: 0, hold: 0, name: 'Clean staging' },
}
const MOST = 9        // links a chain counts to
const PAYS = 5        // and the most it's paid times over
export const SURGE = 0.55   // the most it's ever thrown forward by

// what a trick just did: the surge it adds, how many times over it pays, and what to call it
export type Done = { surge: number, times: number, text: string }

export function Tricks(opts: { figures: Figures }) {
	const f = opts.figures
	let chain = 0
	let left = 0

	return {
		// something slipped past or smashed. Out of its family it pays once, and there's nothing to chain
		link(trick: 'slip' | 'smash'): Done | null {
			if (f.trick !== trick) return null
			const rule = RULES[trick]
			chain = Math.min(MOST, chain + 1)
			left = rule.hold
			return { surge: (rule.surge + rule.more * (chain - 1)) * f.gain, times: Math.min(PAYS, chain), text: chain > 1 ? `${rule.name} ×${chain}` : rule.name }
		},
		// a stage dropped cleanly. The Stack's own gear only helps the Stack
		clean: (): Done => ({ surge: RULES.stage.surge * (f.trick === 'stage' ? f.gain : 0.7), times: 1, text: RULES.stage.name }),
		// hit: the chain's gone
		hurt() {
			chain = 0
			left = 0
		},
		step(dt: number) {
			if (chain === 0) return
			left -= dt
			if (left <= 0) chain = 0
		},
		// for the HUD: how long the chain is, and the share of its wait left
		state: () => ({ chain: chain, left: chain && f.trick ? left / RULES[f.trick].hold : 0 }),
	}
}

export type Tricks = ReturnType<typeof Tricks>
