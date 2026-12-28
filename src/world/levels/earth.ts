import type { Level } from '.'

// From the launch pad to the Moon. Altitudes in metres, each band with its own cast.
export const earth: Level = {
	id: 'earth',
	name: 'Earth to the Moon',
	destination: { name: 'The Moon', alt: 384_400_000 },
	zones: [
		{ id: 'lake', name: 'Over the lake', from: 0, cast: { brick: ['party'], mover: ['gull', 'bat'], giant: ['kite'], falling: [] } },
		{ id: 'low', name: 'Low sky', from: 400, cast: { brick: ['party', 'drone'], mover: ['gull', 'goose'], giant: ['hotair', 'kite'], falling: [] } },
		{ id: 'clouds', name: 'The cloud deck', from: 1_000, cast: { brick: ['lantern', 'party'], mover: ['goose', 'plane'], giant: ['hotair'], falling: [] } },
		{ id: 'open', name: 'Open sky', from: 3_000, cast: { brick: ['weather', 'lantern'], mover: ['plane', 'goose', 'glider'], giant: ['hotair'], falling: [] } },
		{ id: 'airways', name: 'Airways', from: 6_000, cast: { brick: ['weather'], mover: ['heli', 'plane'], giant: ['airliner'], falling: [] } },
		{ id: 'stratosphere', name: 'Stratosphere', from: 12_000, cast: { brick: ['weather'], mover: ['spy', 'solar'], giant: ['research', 'airship'], falling: [] } },
		{ id: 'balloons', name: 'High stratosphere', from: 25_000, cast: { brick: ['weather'], mover: ['spy', 'solar'], giant: ['research', 'airship'], falling: ['meteor'] } },
		{ id: 'mesosphere', name: 'Mesosphere', from: 50_000, cast: { brick: ['scrap'], mover: ['satellite'], giant: ['stage'], falling: ['meteor', 'junk'] } },
		{ id: 'space', name: 'The airglow line', from: 100_000, cast: { brick: ['scrap'], mover: ['satellite'], giant: ['station'], falling: ['meteor', 'stage'] } },
		{ id: 'leo', name: 'Low orbit', from: 160_000, cast: { brick: ['scrap'], mover: ['satellite'], giant: ['station'], falling: ['stage'] } },
		{ id: 'high', name: 'High orbit', from: 2_000_000, cast: { brick: ['scrap'], mover: ['satellite'], giant: ['station'], falling: [] } },
		{ id: 'moon', name: 'The Moon', from: 300_000_000, cast: { brick: ['scrap'], mover: ['satellite'], giant: [], falling: [] } },
	],
	// low down the air holds the evening's colour and hides most stars; climbing, it thins to black
	// and the stars come out
	sky: [
		{ alt: 0, air: 1, stars: 0.3 },
		{ alt: 3_000, air: 0.85, stars: 0.45 },
		{ alt: 30_000, air: 0.45, stars: 0.75 },
		{ alt: 100_000, air: 0.12, stars: 0.95 },
		{ alt: 1_000_000, air: 0, stars: 1 },
	],
	airglow: 100_000,
	seed: 1969,
}
