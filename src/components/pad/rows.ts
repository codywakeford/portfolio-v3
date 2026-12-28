// What a rocket adds up to, a row a figure: the pad's panel shows them all, and the tree's card the ones
// a part would change.
import { levels } from '../../world/levels'
import { format } from './format'
import type { GlyphId } from './glyphs'
import type { Figures } from '../../game/figures'
import type { Prediction } from '../../game/predict'

const MOON = levels[0].destination.alt

export type Pair = { figures: Figures, prediction: Prediction }
// glyph: its icon, whose colour its value is drawn in
export type Row = { label: string, glyph: GlyphId, get: (p: Pair) => number, show: (v: number) => string, better: 'up' | 'down' }

export const ROWS: Row[] = [
	{ label: 'Pace', glyph: 'dv', get: p => p.figures.pace, show: v => v.toFixed(1), better: 'up' },
	{ label: 'Burn', glyph: 'thrust', get: p => p.figures.burn, show: format.time, better: 'up' },
	{ label: 'Turning', glyph: 'turn', get: p => p.figures.turn, show: format.turn, better: 'up' },
	{ label: 'Hull', glyph: 'hull', get: p => p.figures.health, show: v => `${v}`, better: 'up' },
	{ label: 'Safe after a hit', glyph: 'time', get: p => p.figures.grace, show: format.time, better: 'up' },
	{ label: 'Mass', glyph: 'mass', get: p => p.figures.mass, show: format.mass, better: 'down' },
	{ label: 'Launch rail', glyph: 'rail', get: p => p.figures.rail, show: v => v > 0 ? format.height(v) : 'none', better: 'up' },
]
export const PREDICT: Row[] = [
	{ label: 'Height', glyph: 'height', get: p => p.prediction.apogee, show: v => v >= MOON ? 'The Moon' : format.height(v), better: 'up' },
	{ label: 'Flight', glyph: 'time', get: p => p.prediction.flight, show: format.time, better: 'up' },
]

// what would change between two ships, most of them first as they're listed
export function changes(now: Pair, next: Pair): { label: string, now: string, next: string, good: boolean }[] {
	return [...PREDICT.slice(0, 1), ...ROWS].flatMap(r => {
		const a = r.show(r.get(now))
		const b = r.show(r.get(next))
		return a === b ? [] : [{ label: r.label, now: a, next: b, good: (r.get(next) > r.get(now)) === (r.better === 'up') }]
	})
}
