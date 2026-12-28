import type { Level } from '.'

// From the launch pad to the Moon. Altitudes in metres, each band with its own cast.
export const earth: Level = {
	id: 'earth',
	name: 'Earth to the Moon',
	destination: { name: 'The Moon', alt: 384_400_000 },
	zones: [
		{ id: 'lake', name: 'Over the lake', from: 0, cast: { brick: ['party'], mover: ['gull', 'bat'], giant: ['kite'], falling: [] } },
		{ id: 'low', name: 'Low sky', from: 400, cast: { brick: ['party', 'drone'], mover: ['gull', 'goose'], giant: ['hotair', 'kite'], falling: [] } },
		{ id: 'clouds', name: 'The storm deck', from: 1_200, weather: 'storm', calm: 1.25, cast: { brick: ['lantern', 'party'], mover: ['goose', 'plane'], giant: ['hotair'], falling: [] } },
		{ id: 'open', name: 'Open sky', from: 3_000, cast: { brick: ['weather', 'lantern'], mover: ['plane', 'goose', 'glider'], giant: ['hotair'], falling: [] } },
		{ id: 'airways', name: 'The jet stream', from: 7_000, weather: 'jet', cast: { brick: ['weather'], mover: ['heli', 'plane'], giant: ['airliner'], falling: [] } },
		{ id: 'stratosphere', name: 'Stratosphere', from: 13_000, cast: { brick: ['weather'], mover: ['spy', 'solar'], giant: ['research', 'airship'], falling: [] } },
		{ id: 'balloons', name: 'Meteor country', from: 28_000, weather: 'shower', cast: { brick: ['weather'], mover: ['spy', 'solar'], giant: ['research', 'airship'], falling: ['meteor'] } },
		{ id: 'mesosphere', name: 'Mesosphere', from: 55_000, calm: 1.2, cast: { brick: ['scrap'], mover: ['satellite'], giant: ['stage'], falling: ['meteor', 'junk'] } },
		{ id: 'space', name: 'The edge of space', from: 100_000, calm: 1.6, cast: { brick: ['scrap'], mover: ['satellite'], giant: ['station'], falling: ['meteor'] } },
		{ id: 'leo', name: 'Low orbit', from: 200_000, calm: 1.8, cast: { brick: ['scrap'], mover: ['satellite'], giant: ['station'], falling: ['stage'] } },
		{ id: 'high', name: 'High orbit', from: 2_000_000, calm: 2, cast: { brick: ['scrap'], mover: ['satellite'], giant: ['station'], falling: ['rock'] } },
		{ id: 'deep', name: 'Between worlds', from: 40_000_000, calm: 2.2, cast: { brick: ['rock'], mover: ['probe'], giant: ['boulder'], falling: ['rock'] } },
		{ id: 'moon', name: 'The Moon\'s doorstep', from: 220_000_000, calm: 2.2, cast: { brick: ['rock'], mover: ['probe'], giant: ['boulder'], falling: ['rock'] } },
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
