// A level is data: where you start, where you're going, the zones between and how the sky looks
// on the way. Reaching a level's destination unlocks the next, which starts from there.
import { earth } from './earth'
import type { FlierId } from './fliers'

export type Rgb = [number, number, number]

// a band of the way up: what it's called, where it starts, and what flies in it, by weight, and how
// thickly: things per 100 m of the screen climbed (the sky is drawn squeezed), at the band's foot (it
// thickens as it goes), and the share of
// them that come close to the rocket's path (the rest pass anywhere on screen)
export type Zone = { id: string, name: string, from: number, density: number, aimed: number, fliers: { id: FlierId, weight: number }[] }

// the sky at one altitude: how much air is still over you (1 at the ground, 0 in space: the theme's
// colours fade to space's as it goes), and how many stars get through
export type SkyKey = { alt: number, air: number, stars: number }

export type Level = {
	id: string
	name: string
	destination: { name: string, alt: number }
	zones: Zone[]
	sky: SkyKey[]
	airglow: number | null  // the altitude of the airglow line, where there's air to glow
	seed: number
}

export const levels: Level[] = [earth]

// the sky at an altitude, between the level's keys, on a log scale so the low kilometres get their room
export function sky(level: Level, alt: number): Omit<SkyKey, 'alt'> {
	const keys = level.sky
	const a = Math.log10(Math.max(alt, 1))
	for (let i = 1; i < keys.length; i++) {
		const lo = keys[i - 1]
		const hi = keys[i]
		if (alt <= hi.alt) {
			const t = clamp01((a - Math.log10(Math.max(lo.alt, 1))) / (Math.log10(hi.alt) - Math.log10(Math.max(lo.alt, 1))))
			return { air: lo.air + (hi.air - lo.air) * t, stars: lo.stars + (hi.stars - lo.stars) * t }
		}
	}
	const last = keys[keys.length - 1]
	return { air: last.air, stars: last.stars }
}

export function zone(level: Level, alt: number) {
	let found = level.zones[0]
	for (const z of level.zones) if (alt >= z.from) found = z
	return found
}

function clamp01(v: number) { return Math.min(1, Math.max(0, v)) }
